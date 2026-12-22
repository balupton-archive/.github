import { execFileSync } from 'node:child_process'

export const DEFAULT_ORG = 'balupton-archive'
export const DEFAULT_SOURCE = 'balupton'

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function getToken() {
	if (process.env.GH_TOKEN) return process.env.GH_TOKEN
	try {
		return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8' }).trim()
	} catch {
		throw new Error('Set GH_TOKEN or authenticate the GitHub CLI with gh auth login')
	}
}

export function createApi(token) {
	return async function api(method, path, body, options = {}) {
		const url = path.startsWith('http') ? path : `https://api.github.com${path}`
		for (let attempt = 0; attempt < 6; attempt++) {
			let res
			try {
				res = await fetch(url, {
					method,
					headers: {
						Authorization: `Bearer ${token}`,
						Accept: options.accept || 'application/vnd.github+json',
						'X-GitHub-Api-Version': '2022-11-28',
						'User-Agent': 'balupton-archive-maintenance',
						...(body ? { 'Content-Type': 'application/json' } : {}),
					},
					body: body ? JSON.stringify(body) : undefined,
				})
			} catch (error) {
				if (attempt === 5) return { ok: false, status: 0, text: String(error), data: null, headers: new Headers() }
				await sleep(1000 * (attempt + 1))
				continue
			}
			const text = await res.text()
			let data = null
			try {
				data = text ? JSON.parse(text) : null
			} catch {
				data = null
			}
			if (res.ok) return { ok: true, status: res.status, data, text, headers: res.headers }
			if (res.status === 404 || res.status === 422) return { ok: false, status: res.status, data, text, headers: res.headers }
			if (res.status === 429 || res.status === 403 || res.status >= 500) {
				const retryAfter = Number(res.headers.get('retry-after'))
				if (attempt < 5) {
					await sleep((retryAfter > 0 ? retryAfter : Math.min(30, 2 ** attempt)) * 1000)
					continue
				}
			}
			return { ok: false, status: res.status, data, text, headers: res.headers }
		}
		return { ok: false, status: 0, text: 'retries exhausted', data: null, headers: new Headers() }
	}
}

export async function paginateRest(api, path, key = null) {
	const items = []
	for (let page = 1; page <= 100; page++) {
		const sep = path.includes('?') ? '&' : '?'
		const res = await api('GET', `${path}${sep}per_page=100&page=${page}`)
		if (!res.ok) return { ok: false, error: `${res.status}: ${(res.text || '').slice(0, 200)}`, items }
		const pageItems = key ? res.data?.[key] : res.data
		if (!Array.isArray(pageItems)) return { ok: false, error: 'unexpected response shape', items }
		items.push(...pageItems)
		if (pageItems.length < 100) return { ok: true, items }
	}
	return { ok: true, items }
}

export async function paginateGraphql(api, query, connectionPath, variables = {}) {
	const nodes = []
	let after = null
	for (let page = 0; page < 100; page++) {
		const res = await api('POST', '/graphql', { query, variables: { ...variables, after } }, { accept: 'application/json' })
		if (!res.ok) return { ok: false, error: `${res.status}: ${(res.text || '').slice(0, 200)}`, nodes }
		if (res.data?.errors?.length) return { ok: false, error: JSON.stringify(res.data.errors), nodes }
		let connection = res.data?.data
		for (const part of connectionPath) connection = connection?.[part]
		if (!connection) return { ok: false, error: 'unexpected GraphQL response shape', nodes }
		nodes.push(...(connection.nodes || []))
		if (!connection.pageInfo?.hasNextPage) return { ok: true, nodes }
		after = connection.pageInfo.endCursor
	}
	return { ok: true, nodes }
}

export function parseCommonArgs(argv) {
	const args = { positional: [], flags: new Set(), options: {} }
	for (let i = 0; i < argv.length; i++) {
		const value = argv[i]
		if (value.startsWith('--')) {
			const [key, inline] = value.slice(2).split('=', 2)
			if (inline !== undefined) {
				args.options[key] = inline
			} else if (['org', 'source', 'owner', 'file', 'stale-days', 'stale-cutoff', 'only'].includes(key)) {
				args.options[key] = argv[++i]
			} else {
				args.flags.add(key)
			}
		} else {
			args.positional.push(value)
		}
	}
	return args
}
