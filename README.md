# balupton-archive

This organization preserves archived personal repositories from [@balupton](https://github.com/balupton) that are no longer maintained or needed as showcases. All repositories here are archived read-only.

## Current state

As of 2026-12-22:

- **134 archived repositories**: 127 archived forks and 7 archived personal repositories.
- `balupton` retains **27 repositories**: 26 non-forks and 1 fork, [`balupton/developer-community-projects`](https://github.com/balupton/developer-community-projects), kept because it has an active PR.
- [`balupton-archive/cloud9`](https://github.com/balupton-archive/cloud9) has no fork parent anymore. Treat it as an archival record for the removed origin.
- Some archived forks preserve pre-rewrite or pre-reset upstream history that no longer exists in their parent, for example `Semantic-UI`, `newww`, `docs-1`, `neompd`, `now-desktop`, and `cson-parser`. Keep these as archival mirrors.
- Replacement notes live in archived repository descriptions where applicable. For example, [`balupton-archive/littlesnitch-filters`](https://github.com/balupton-archive/littlesnitch-filters) names [`bevry-labs/filters`](https://github.com/bevry-labs/filters) as its replacement.

## Persistence and maintenance

Archived repositories stay readable and cloneable, and keep their history, releases, tags, and issue records. GitHub redirects old repository URLs after a transfer. Do not delete an archived repository when it is the only surviving copy of a rewritten, reset, or deleted origin, or when it contains unique commits.

To archive another repository:

1. Check upstream usage, forks, clones, PRs and issues that reference it, and unique commits authored by the relevant maintainers.
2. Check whether the origin still exists and whether a replacement project exists.
3. Close or supersede open PRs with accurate comments that describe what happened.
4. Transfer the repository to this organization and archive it:

    ```sh
    gh api -X POST repos/balupton/<repo>/transfer -f new_owner=balupton-archive
    gh api -X PATCH repos/balupton-archive/<repo> -F archived=true
    ```

5. Add a replacement reference to the repository description when a successor project exists.
6. Update the archive counts and notes in this README.

This `.github` repository holds the organization profile at [`profile/README.md`](profile/README.md). Keep it and [`README.md`](README.md) aligned when state changes.
