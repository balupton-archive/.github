# Archive state report

Generated: 2026-12-22

## Current state

- `balupton-archive` holds **151 archived repositories**: **127 archived forks** and **24 archived personal repositories**.
- The active repository in this organization is [`balupton-archive/.github`](https://github.com/balupton-archive/.github), which hosts the organization profile and archive maintenance documentation.
- `balupton` retains **17 repositories**: **16 non-fork repositories** (including 5 private repositories) and **1 fork**, [`balupton/developer-community-projects`](https://github.com/balupton/developer-community-projects).
- `balupton/developer-community-projects` is retained because it has an open PR: [`1Password/developer-community-projects#37`](https://github.com/1Password/developer-community-projects/pull/37).

## Archival records and missing origins

- [`balupton-archive/cloud9`](https://github.com/balupton-archive/cloud9) has no fork parent. Treat it as an archival record for the removed origin.
- Several archived forks preserve old upstream history that is no longer in the current parent repository. Keep them as archival mirrors. Examples:
  - `Semantic-UI` — parent history was rewritten; the fork keeps the pre-rewrite commits (`Former-commit-id` references the fork commit `cfdd30a6`).
  - `newww`, `docs-1`, `neompd`, `now-desktop`, `cson-parser`, `docs-3`, `static-site-generators`, and `newww-1` — parent history was reset, replaced, or reparented; the forks hold old upstream commits authored by the original maintainers.

## Migration notes

- The automated base-file sync commits added on 2026-12-22 were removed from archived repositories so their histories were not artificially bumped. The affected repositories were `astro-cfpages-esbuild-resolution-bug`, `errlop-issue-2`, `es6-javascript-class-interop`, `eslint-issue-import-extensions`, `littlesnitch-filters`, and `typescript-consume-jsdoc`.
- [`balupton-archive/littlesnitch-filters`](https://github.com/balupton-archive/littlesnitch-filters) names [`bevry-labs/filters`](https://github.com/bevry-labs/filters) as its replacement in the repository description.
- `balupton/desert-ant-cli` and `balupton/desert-ant-core` were archived after Desert Ant implemented their own kernels and runtime rather than the LiteRT contribution.
  - [`Desert-Ant-Labs/desert-ant-cli#14`](https://github.com/Desert-Ant-Labs/desert-ant-cli/pull/14) is closed.
  - [`Desert-Ant-Labs/desert-ant-core#264`](https://github.com/Desert-Ant-Labs/desert-ant-core/pull/264) is closed.
  - [`bevry-vibes/ai-export`](https://github.com/bevry-vibes/ai-export) adopted the official Desert Ant CLI for Title and Redact across macOS, Linux, and Windows:
    - [`d1d13ef`](https://github.com/bevry-vibes/ai-export/commit/d1d13ef875cf4e9b72f6f837b0f8a987f62b2717) — `feat(desert-ant): use the official CLI on every platform`
    - [`727a6ce`](https://github.com/bevry-vibes/ai-export/commit/727a6ce50e73e7d388f3dd68a7fec8bce35ae2bb) — `feat(desertant): batch titles and redactions over MCP`

## Related reports

- [Archived repositories](./archived-repositories.md)
- [Retained balupton repositories](./retained-balupton-repos.md)
