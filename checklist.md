# Release checks

## Local evidence — 2026-12-28

| Command | Exit | Result |
|---|---:|---|
| `PATH=/home/sinlucidious/.nvm/versions/node/v22.24.0/bin:$PATH npm ci` | 0 | Installed 244 packages; npm reported 9 existing audit findings (5 moderate, 2 high, 2 critical). No dependency changes were made. |
| `npm run typecheck` | 0 | TypeScript passed. |
| `npm run lint` | 0 | ESLint passed. |
| `npm test` | 0 | 2 files, 15 tests passed. |
| `npm run build` | 0 | Vite built nested static assets successfully. |
| `npm run visual:review` | 0 | Desktop, 320px mobile, and 412px DPR 3 passed. Paste text and image OCR, equipment comparison, and S24 Ultra PWA/offline checks passed. |

The visual review screenshots were written to `/tmp/sanctuary-forge-review-uEXSCl/` and are intentionally not tracked.

## Publish evidence

- [ ] GitHub Actions build and nested asset smoke check pass.
- [ ] Pages deployment completes.
- [ ] Live nested HTML, JS, CSS, service worker, OCR worker, and English OCR data respond.
