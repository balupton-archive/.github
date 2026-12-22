#!/usr/bin/env node
import { createApi, DEFAULT_ORG, DEFAULT_SOURCE, getToken, paginateGraphql, parseCommonArgs } from './lib.mjs'

const args = parseCommonArgs(process.argv.slice(2))
const org = args.options.org || DEFAULT_ORG
const source = args.options.source || DEFAULT_SOURCE
const json = args.flags.has('json')
const api = createApi(getToken())

const orgQuery = `query($org: String!, $after: String) {
	organization(login: $org) {
		repositories(first: 100, after: $after, ownerAffiliations: [OWNER]) {
			pageInfo { hasNextPage endCursor }
			nodes { name nameWithOwner isArchived isFork parent { nameWithOwner } }
		}
	}
}`
const sourceQuery = `query($owner: String!, $after: String) {
	repositoryOwner(login: $owner) {
		repositories(first: 100, after: $after, ownerAffiliations: [OWNER]) {
			pageInfo { hasNextPage endCursor }
			nodes { name nameWithOwner isArchived isFork parent { nameWithOwner } }
		}
	}
}`

const orgReposResult = await paginateGraphql(api, orgQuery, ['organization', 'repositories'], { org })
if (!orgReposResult.ok) {
	console.error(`Failed to list ${org} repositories: ${orgReposResult.error}`)
	process.exit(1)
}
const sourceReposResult = await paginateGraphql(api, sourceQuery, ['repositoryOwner', 'repositories'], { owner: source })
if (!sourceReposResult.ok) {
	console.error(`Failed to list ${source} repositories: ${sourceReposResult.error}`)
	process.exit(1)
}

const orgRepos = orgReposResult.nodes
const sourceRepos = sourceReposResult.nodes
const archivedOrg = orgRepos.filter((r) => r.isArchived)
const activeOrg = orgRepos.filter((r) => !r.isArchived)
const archivedForks = archivedOrg.filter((r) => r.isFork)
const archivedNonForks = archivedOrg.filter((r) => !r.isFork)
const missingOrigins = orgRepos.filter((r) => r.isFork && !r.parent)
const retainedForks = sourceRepos.filter((r) => r.isFork)
const retainedNonForks = sourceRepos.filter((r) => !r.isFork)

const result = {
	generatedAt: new Date().toISOString(),
	org,
	source,
	org: {
		total: orgRepos.length,
		archived: archivedOrg.length,
		archivedForks: archivedForks.length,
		archivedNonForks: archivedNonForks.length,
		active: activeOrg.map((r) => r.nameWithOwner),
		missingOrigins: missingOrigins.map((r) => r.nameWithOwner),
	},
	sourceAccount: {
		total: sourceRepos.length,
		retainedForks: retainedForks.map((r) => r.nameWithOwner),
		retainedNonForks: retainedNonForks.map((r) => r.nameWithOwner),
		archived: sourceRepos.filter((r) => r.isArchived).map((r) => r.nameWithOwner),
	},
}

if (json) {
	console.log(JSON.stringify(result, null, 2))
} else {
	console.log(`Archive organization: ${org}`)
	console.log(`- Total repositories: ${result.org.total}`)
	console.log(`- Archived repositories: ${result.org.archived} (${result.org.archivedForks} forks, ${result.org.archivedNonForks} non-forks)`)
	console.log(`- Active repositories: ${result.org.active.length}${result.org.active.length ? ` (${result.org.active.join(', ')})` : ''}`)
	console.log(`- Archived forks with missing origins: ${result.org.missingOrigins.length}${result.org.missingOrigins.length ? ` (${result.org.missingOrigins.join(', ')})` : ''}`)
	console.log(`Source account: ${source}`)
	console.log(`- Retained repositories: ${result.sourceAccount.total} (${result.sourceAccount.retainedForks.length} forks, ${result.sourceAccount.retainedNonForks.length} non-forks)`)
	if (result.sourceAccount.retainedForks.length) console.log(`- Retained forks: ${result.sourceAccount.retainedForks.join(', ')}`)
}
