# Release checks

## Local evidence — 2026-12-28

| Command | Exit | Result |
|---|---:|---|
| `PATH=/home/sinlucidious/.nvm/versions/node/v22.24.0/bin:$PATH npm ci` | 0 | Installed 244 packages; npm reported 9 existing audit findings (5 moderate, 2 high, 2 critical). No dependency changes were made. |
| `npm run typecheck` | 0 | TypeScript passed. |
| `npm run lint` | 0 | ESLint passed. |
| `npm test` | 0 | 2 files, 15 tests passed. |
| `npm run build` | 0 | Vite built nested static assets successfully. |
| `npm run visual:review` | 0 | Desktop, 320px mobile, and 412px DPR 3 passed. Paste text and image OCR, equipment comparison, and S24 Ultra PWA/offline checks passed. Screenshots: `/tmp/sanctuary-forge-review-uEXSCl/` (not tracked). |

## Published evidence

- GitHub Actions run [52300842806](https://github.com/richmondgoh8/sanctuary-forge/actions/runs/52300842806) completed successfully for commit `30a03af2baed7774bb6cd5ab0c19bf54569cc290`. Build, nested asset smoke check, and Pages deployment passed.
- Live site: [https://hazelah.me/sanctuary-forge/](https://hazelah.me/sanctuary-forge/)
- HTTP 200 verified for the nested HTML, manifest, JS/CSS bundles, service worker, OCR worker, and bundled English OCR data.
