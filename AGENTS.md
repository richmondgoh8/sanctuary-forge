# Sanctuary Forge agent guide

## Location and authority
The project lives at `/home/sinlucidious/projects/sanctuary-forge` in WSL. User instructions override this file. `PRD.md` owns product scope and all damage/survival math; `architecture.md` owns module boundaries and state/data contracts; `design.md` owns presentation and accessibility. If they conflict, follow the PRD for scope and math and ask before changing calibration.

## Build order
1. Read PRD, architecture, design, and checklist.
2. Implement pure validation and engine functions before UI wiring.
3. Implement manual comparison, marginal returns, and survival.
4. Add persistence/share codec, then OCR review and local processing.
5. Run all required release checks and update checklist only with recorded evidence.
6. Publish only after checks pass; verify the nested Pages URL and assets.

## Commands
Use the pinned Node version in `.nvmrc` and npm. Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm test`, `npm run typecheck`, `npm run lint`. `npm ci` must work from the committed lockfile.

## Evidence and calibration
Every mechanic must be listed in the evidence registry with exact URL, observed date, patch/build, status, and scope. Distinguish verified, historical, community, user-entered, and unverified evidence. Do not convert a tooltip or inferred coefficient into a confirmed mechanic. Calibration required: Whirlwind ranks 1/5/10/29/30/32 under same weapon, speed, variant, and patch; crit/vulnerable assumptions; all current item rolls; defense conversion. Current references and limitations are in `PRD.md`.

## Release checks
Required before release: `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and a smoke check at `/sanctuary-forge/` confirming HTML, JS, CSS, and bundled OCR assets resolve. GitHub Actions must use separate build/deploy jobs, run on PR and main, and grant Pages permissions only to deployment. Do not claim a deployment until the public URL and assets respond.

## Evidence in reports
Record exact command, exit status, and key output for checks. Never add screenshots, private inputs, credentials, temporary files, or unrelated workspace content to Git. Do not mark a checklist item complete without running its check.
