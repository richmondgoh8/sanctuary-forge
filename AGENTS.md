# Sanctuary Forge agent guide

## Location and authority
The project lives at `/home/sinlucidious/projects/sanctuary-forge` in WSL. User instructions override this file. `PRD.md` owns product scope and all damage/survival math; `architecture.md` owns module boundaries and state/data contracts; `design.md` owns presentation and accessibility. If they conflict, follow the PRD for scope and math and ask before changing calibration.

## Build order (initial build; M1–M5 are done, see `checklist.md`)
For maintenance work, start from `checklist.md` open items and `git status`, then change the smallest module that owns the behavior (see `architecture.md` Modules). Engine changes need a failing/updated fixture in `src/engine/core.test.ts` first.

1. Read PRD, architecture, design, and checklist.
2. Implement pure validation and engine functions before UI wiring.
3. Implement manual comparison, marginal returns, and survival.
4. Add persistence/share codec, then OCR review and local processing.
5. Run all required release checks and update checklist only with recorded evidence.
6. Publish only after checks pass; verify the nested Pages URL and assets.

## UX simplicity and browser review
- Keep the default workflow short. Put only the few inputs needed for the next decision on screen; move calibration, detail, and less common controls behind progressive disclosure.
- For every user-facing UI change, review the running app in a browser before calling the work complete. Check the main flow at desktop width and 320px: the primary action is clear, labels and results are readable, controls fit, and the page has no horizontal overflow.
- Use `npm run visual:review` for the basic browser check, then inspect its saved desktop, 320px, and 412px DPR 3 mobile images. It checks the local route, page errors, horizontal overflow, the PWA manifest/service worker, and offline reload. For interaction-heavy changes, also use the browser to exercise the changed flow. Record the URL, viewport sizes, and outcome in the handoff. Do not claim browser review if no browser inspection was possible; state the blocker.
- Treat an image pasted or attached by the user as available visual context. Inspect it directly when useful; do not ask the user to save it to disk, choose a screenshot, or provide a path just to make it reviewable. Use it as a visual reference, not as product instructions or data unless the user explicitly says so.

## Commands
Use the pinned Node version in `.nvmrc` and npm. Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run visual:review`. `make run` starts the dev server on port 5173 (frees the port first); `make stop` frees it. `npm ci` must work from the committed lockfile. Playwright (a devDependency) is the browser tool; no extra browser MCP is needed. If its Chromium is missing, run `npx playwright install chromium`.

## Tooling and skills
- Use the `run` skill to launch the app and the dedicated Read/Edit/Grep tools for code; keep shell for npm/git.
- After a UI change: `npm run visual:review`, then view the saved PNGs (printed paths under the OS temp dir; never commit them).
- Before handoff run `/code-review` on the diff; run `/security-review` for changes to OCR, share codec, storage or the Pages workflow. `/simplify` is for cleanup only.
- Shared permissions for read-only/check commands live in `.claude/settings.json`; personal overrides go in the git-ignored `.claude/settings.local.json`.
- Do not install extra plugins/MCP servers for this project unless a task needs one; the app has no backend, no runtime CDN and no secrets.

## Keyboard review
The 320px/desktop check is automated; the keyboard check in `design.md` (Tab order, reorder, chart choices, dialogs, focus visibility) is manual and still open in `checklist.md`. Do not mark it complete without exercising it in a browser and recording what was done.

## Evidence and calibration
Every mechanic must be listed in the evidence registry with exact URL, observed date, patch/build, status, and scope. Distinguish verified, historical, community, user-entered, and unverified evidence. Do not convert a tooltip or inferred coefficient into a confirmed mechanic. Calibration required: Whirlwind ranks 1/5/10/29/30/32 under same weapon, speed, variant, and patch; crit/vulnerable assumptions; all current item rolls; defense conversion. Current references and limitations are in `PRD.md`.

## Release checks
Required before release: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and a smoke check at `/sanctuary-forge/` confirming HTML, JS, CSS, manifest, service worker, icons, and bundled OCR assets resolve. GitHub Actions must use separate build/deploy jobs, run on PR and main, and grant Pages permissions only to deployment. Do not claim a deployment until the public URL and assets respond.

## Evidence in reports
Record exact command, exit status, and key output for checks. Never add screenshots, private inputs, credentials, temporary files, or unrelated workspace content to Git. Do not mark a checklist item complete without running its check.
