#!/usr/bin/env node
import fs from 'node:fs'
import { createApi, DEFAULT_ORG, getToken, parseCommonArgs, sleep } from './lib.mjs'

const args = parseCommonArgs(process.argv.slice(2))
const org = args.options.org || DEFAULT_ORG
const dryRun = args.flags.has('dry-run')
const file = args.options.file
const inputs = [...args.positional]
if (file) {
	const text = fs.readFileSync(file, 'utf8')
	for (const line of text.split(/\r?\n/)) {
		const value = line.trim()
		if (value && !value.startsWith('#')) inputs.push(value)
	}
}
if (!inputs.length) {
	console.error('Usage: node scripts/archive-repos.mjs [--dry-run] [--org balupton-archive] [--file repos.txt] owner/repo...')
	process.exit(2)
}

const api = createApi(getToken())
const failures = []

for (const input of inputs) {
	const [owner, repo] = input.replace(/^https:\/\/github\.com\//, '').split('/').filter(Boolean)
	if (!owner || !repo) {
		failures.push({ repo: input, error: 'expected owner/repo' })
		console.error(`FAIL ${input}: expected owner/repo`)
		continue
	}
	const sourceFull = `${owner}/${repo}`
	const destFull = `${org}/${repo}`
	if (dryRun) {
		console.log(`DRY-RUN transfer ${sourceFull} -> ${destFull}, then archive`)
		continue
	}
	let current = await api('GET', `/repos/${destFull}`)
	if (!current.ok) {
		const source = await api('GET', `/repos/${sourceFull}`)
		if (!source.ok) {
			failures.push({ repo: sourceFull, error: `not found at source (${source.status}) or destination (${current.status})` })
			console.error(`FAIL ${sourceFull}: not found at source or destination`)
			continue
		}
		const transfer = await api('POST', `/repos/${sourceFull}/transfer`, { new_owner: org })
		if (!transfer.ok) {
			failures.push({ repo: sourceFull, error: `transfer failed ${transfer.status}: ${(transfer.text || '').slice(0, 200)}` })
			console.error(`FAIL ${sourceFull}: transfer failed ${transfer.status}`)
			continue
		}
		let transferred = false
		for (let i = 0; i < 60; i++) {
			await sleep(1000)
			current = await api('GET', `/repos/${destFull}`)
			if (current.ok) {
				transferred = true
				break
			}
		}
		if (!transferred) {
			failures.push({ repo: sourceFull, error: 'transfer timed out waiting for destination' })
			console.error(`FAIL ${sourceFull}: transfer timeout`)
			continue
		}
	}
	if (!current.data?.archived) {
		const archive = await api('PATCH', `/repos/${destFull}`, { archived: true })
		if (!archive.ok) {
			failures.push({ repo: destFull, error: `archive failed ${archive.status}: ${(archive.text || '').slice(0, 200)}` })
			console.error(`FAIL ${destFull}: archive failed ${archive.status}`)
			continue
		}
	}
	console.log(`ARCHIVED ${destFull}`)
}

if (failures.length) {
	console.error(`${failures.length} failure(s)`)
	process.exit(1)
}
