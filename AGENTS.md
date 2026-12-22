# AGENTS.md

This project conforms to Bevry's skills.
Reference their remote URLs only - do not pull their contents into this file.
When a referenced skill applies with your project's tweaks, the local `<name>.md` file at this repo root references the remote URL and lists the tweaks underneath;
this process is documented in the upstream repo's [local tweaks pattern](https://github.com/bevry-vibes/skills#local-tweaks-pattern).

- https://github.com/bevry-vibes/skills/blob/main/policy.md - **applies**.
- https://github.com/bevry-vibes/skills/blob/main/license.md - **applies**.
- https://github.com/bevry-vibes/skills/blob/main/conventions.md - **applies**.
- https://github.com/bevry-vibes/skills/blob/main/secrets.md - **applies**. Use only the GitHub CLI token or `GH_TOKEN`; never commit a token.
- https://github.com/bevry-vibes/skills/blob/main/author.md - **applies**.
- https://github.com/bevry-vibes/skills/blob/main/commits.md - **applies**.
- https://github.com/bevry-vibes/skills/blob/main/plans.md - **applies**. Keep migration plans and prompt companions in `.plans/`.
- https://github.com/bevry-vibes/skills/blob/main/powershell.md - **does not apply**. Maintenance scripts use Node.js.
- https://github.com/bevry-vibes/skills/blob/main/python.md - **does not apply**. This project uses Node.js scripts.
- https://github.com/bevry-vibes/skills/blob/main/zig.md - **does not apply**. This project has no Zig code.
- https://github.com/bevry-vibes/skills/blob/main/automate.md - **does not apply**. This project has no macOS automation permissions.
- https://github.com/bevry-vibes/skills/blob/main/emdash.md - **does not apply**. This project has no EmDash deployment.
- https://github.com/bevry-vibes/skills/blob/main/zcode.md - **does not apply**. The harness is OpenCode.
- https://github.com/bevry-vibes/skills/blob/main/minimax.md - **does not apply**. This project has no MiniMax model tweaks.

## Project rules

- Keep archived repositories read-only and preserve repositories that hold unique commits or missing-origin history.
- Update `profile/README.md`, `README.md`, and `reports/` after archive changes.
- Never post a new PR or issue comment without an accurate statement of the outcome and a freshly generated `Assisted-by` trailer.
