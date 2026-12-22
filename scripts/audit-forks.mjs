#!/usr/bin/env node
import { createApi, DEFAULT_SOURCE, getToken, paginateGraphql, paginateRest, parseCommonArgs, sleep } from './lib.mjs'

const args = parseCommonArgs(process.argv.slice(2))
const owner = args.options.owner || args.options.source || DEFAULT_SOURCE
const staleDays = Number(args.options['stale-days'] || 365)
const json = args.flags.has('json')
const now = new Date()
const cutoff = new Date(now.getTime() - staleDays * 24 * 60 * 60 * 1000).toISOString()
const api = createApi(getToken())

const forksQuery = `query($owner: String!, $after: String) {
	repositoryOwner(login: $owner) {
		repositories(first: 100, after: $after, isFork: true, ownerAffiliations: [OWNER]) {
			pageInfo { hasNextPage endCursor }
			nodes {
				name
				nameWithOwner
				isArchived
				createdAt
				pushedAt
				defaultBranchRef { name target { oid } }
				refs(refPrefix: "refs/heads/", first: 100) {
					totalCount
					nodes { name target { oid } }
				}
				parent {
					nameWithOwner
					defaultBranchRef { name target { oid } }
				}
			}
		}
	}
}`

const forksResult = await paginateGraphql(api, forksQuery, ['repositoryOwner', 'repositories'], { owner })
if (!forksResult.ok) {
	console.error(`Failed to list ${owner} forks: ${forksResult.error}`)
	process.exit(1)
}
const forks = forksResult.nodes
const parentBranchCache = new Map()
const report = []

function isOwnerCommit(commit, login) {
	const commitAuthor = commit.commit?.author || {}
	const authorLogin = (commit.author?.login || '').toLowerCase()
	const name = (commitAuthor.name || '').toLowerCase()
	const email = (commitAuthor.email || '').toLowerCase()
	return authorLogin === login.toLowerCase() || name.includes(login.toLowerCase()) || email.endsWith(`@${login.toLowerCase()}.com`)
}

async function getParentBranches(parentFull) {
	if (parentBranchCache.has(parentFull)) return parentBranchCache.get(parentFull)
	const result = await paginateRest(api, `/repos/${parentFull}/branches`)
	const map = result.ok ? new Map(result.items.map((b) => [b.name, b.commit.sha])) : null
	parentBranchCache.set(parentFull, map)
	return map
}

for (const fork of forks) {
	const entry = {
		name: fork.name,
		fullName: fork.nameWithOwner,
		parent: fork.parent?.nameWithOwner || null,
		originExists: !!fork.parent,
		status: null,
		aheadBy: null,
		behindBy: null,
		ownerCommits: [],
		unresolvedBranches: [],
		truncatedBranches: [],
		stale: true,
		latestOwnerCommitAt: null,
	}
	const forkBranches = fork.refs?.nodes || []
	const forkBranchDefault = fork.defaultBranchRef?.name || null
	if (!fork.parent) {
		entry.unresolvedBranches.push({ branch: forkBranchDefault || '(unknown)', note: 'fork parent is null' })
		report.push(entry)
		continue
	}
	const parentBranches = await getParentBranches(fork.parent.nameWithOwner)
	const defaultBranch = fork.parent.defaultBranchRef?.name || 'master'
	const [pOwner, pRepo] = fork.parent.nameWithOwner.split('/')
	for (const branch of forkBranches) {
		const base = parentBranches?.has(branch.name) ? branch.name : defaultBranch
		const res = await api('GET', `/repos/${pOwner}/${pRepo}/compare/${encodeURIComponent(base)}...${encodeURIComponent(owner)}:${encodeURIComponent(branch.name)}`)
		if (!res.ok) {
			entry.unresolvedBranches.push({ branch: branch.name, note: `compare ${res.status}` })
			continue
		}
		const cmp = res.data
		if (branch.name === forkBranchDefault && entry.status === null) {
			entry.status = cmp.status
			entry.aheadBy = cmp.ahead_by
			entry.behindBy = cmp.behind_by
		}
		const commits = cmp.commits || []
		if (cmp.ahead_by > commits.length) entry.truncatedBranches.push({ branch: branch.name, aheadBy: cmp.ahead_by, returned: commits.length })
		for (const commit of commits) {
			if (!isOwnerCommit(commit, owner)) continue
			entry.ownerCommits.push({
				sha: commit.sha,
				date: commit.commit?.author?.date || '',
				message: (commit.commit?.message || '').split('\n')[0],
				branch: branch.name,
			})
		}
	}
	const deduped = new Map()
	for (const commit of entry.ownerCommits) {
		if (!deduped.has(commit.sha)) deduped.set(commit.sha, { ...commit, branches: [commit.branch] })
		else if (!deduped.get(commit.sha).branches.includes(commit.branch)) deduped.get(commit.sha).branches.push(commit.branch)
	}
	entry.ownerCommits = [...deduped.values()].map(({ branch, ...rest }) => rest)
	entry.latestOwnerCommitAt = entry.ownerCommits.map((c) => c.date).filter(Boolean).sort().pop() || null
	entry.stale = !entry.latestOwnerCommitAt || entry.latestOwnerCommitAt < cutoff
	report.push(entry)
}

report.sort((a, b) => a.name.localeCompare(b.name))
if (json) {
	console.log(JSON.stringify({ generatedAt: now.toISOString(), owner, staleDays, staleCutoff: cutoff, forks: report }, null, 2))
} else {
	const stale = report.filter((f) => f.stale)
	const active = report.filter((f) => !f.stale)
	console.log(`Owner: ${owner}`)
	console.log(`Forks: ${report.length} (${active.length} not stale, ${stale.length} stale; stale before ${cutoff.slice(0, 10)})`)
	console.log(`Missing origins: ${report.filter((f) => !f.originExists).map((f) => f.name).join(', ') || 'none'}`)
	for (const fork of report) {
		const state = fork.stale ? 'stale' : 'not-stale'
		const origin = fork.originExists ? fork.parent : 'ORIGIN MISSING'
		const commits = fork.ownerCommits.length ? `, ${fork.ownerCommits.length} commits by ${owner}` : ''
		console.log(`- ${fork.name} -> ${origin} [${state}${commits}]`)
		for (const commit of fork.ownerCommits) console.log(`  - ${commit.sha.slice(0, 8)} ${commit.date.slice(0, 10)} [${commit.branches.join(', ')}] ${commit.message}`)
		for (const branch of fork.unresolvedBranches) console.log(`  - unresolved branch ${branch.branch}: ${branch.note}`)
		for (const branch of fork.truncatedBranches) console.log(`  - truncated compare ${branch.branch}: ${branch.returned} of ${branch.aheadBy} commits returned`)
	}
}
