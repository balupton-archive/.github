# balupton-archive maintenance

This repository hosts the organization profile and maintenance materials for [`balupton-archive`](https://github.com/balupton-archive). The public summary is in [`profile/README.md`](./profile/README.md); detailed state reports live in [`reports/`](./reports).

## Archive state

- Archived repositories are read-only. They stay readable and cloneable, and keep their history, releases, tags, and issue records.
- Do not apply automated base-file sync commits to archived repositories. Preserve their existing history and do not artificially bump their timestamps.
- GitHub redirects old repository URLs after a transfer. Do not delete an archived repository when it is the only surviving copy of a rewritten, reset, or deleted origin, or when it contains unique commits.
- Keep repository replacement references in the archived repository description.
- Keep [`profile/README.md`](./profile/README.md), [`README.md`](./README.md), and [`reports/`](./reports) aligned when the archive state changes.

## Archive another repository

1. Check upstream usage, forks, clones, PRs, issues that reference it, and unique commits authored by the relevant maintainers.
2. Check whether the origin still exists and whether a replacement project exists.
3. Close or supersede open PRs with accurate comments. Use the `assisted-by` trailer for agent-authored comments.
4. Transfer the repository to `balupton-archive` and archive it. You can use [`scripts/archive-repos.mjs`](./scripts/archive-repos.mjs):

    ```sh
    GH_TOKEN="$(gh auth token)" node scripts/archive-repos.mjs balupton/<repo>
    ```

5. Add a replacement reference to the archived repository description when a successor exists.
6. Update the reports and counts:

    ```sh
    node scripts/audit-archive.mjs
    ```

## Helper scripts

- [`scripts/archive-repos.mjs`](./scripts/archive-repos.mjs) — transfer repositories to `balupton-archive` and archive them. Accepts `owner/repo` arguments or `--file <path>` with one repository per line. Supports `--dry-run`.
- [`scripts/audit-archive.mjs`](./scripts/audit-archive.mjs) — list unarchived repositories, missing origins, archived counts, and repositories retained on `balupton`. Supports `--json`.
- [`scripts/audit-forks.mjs`](./scripts/audit-forks.mjs) — inspect `balupton` forks: parent, default-branch compare state, unique commits authored by `balupton`, stale status, and missing origins.

All scripts use `GH_TOKEN`, or fall back to `gh auth token`. They require Node.js 18 or later.

## Reports

- [`reports/archive-state.md`](./reports/archive-state.md) — current state and migration notes.
- [`reports/archived-repositories.md`](./reports/archived-repositories.md) — archived repository list.
- [`reports/retained-balupton-repos.md`](./reports/retained-balupton-repos.md) — repositories still on `balupton`.

<!-- LICENSE/ -->

## License

Unless stated otherwise all works are:

- Copyright &copy; [Benjamin Lupton](https://balupton.com)

and licensed under:

- [Reciprocal Public License 1.5](http://spdx.org/licenses/RPL-1.5.html)

<!-- /LICENSE -->
