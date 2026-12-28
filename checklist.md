# Delivery checklist

## M1 — Documents and scaffold
- [x] Resolve lowercase WSL projects directory; inspect target (absent).
- [x] Create root specifications before implementation.
- [x] Scaffold Vite/Preact/strict TS and lock dependencies. Evidence: `npm ci` completed.

## M2 — Core workflow
- [x] Validation and pure damage/rank engine. Evidence: typecheck and 9 engine fixtures pass.
- [x] Candidate replacement and completeness semantics. Evidence: candidate deltas/replacements implemented; typecheck and fixtures pass.
- [x] Marginal rank chart and discrete rank step. Evidence: production build passes.
- [x] Survival entered-hit sandbox. Evidence: strict equality fixture passes.
- [x] Acceptance fixtures. Evidence: `npm test` — 9 tests passed.

## M3 — State and ingestion
- [x] Validated local storage and versioned bounded share codec. Evidence: typecheck/build pass.
- [x] Text parsing/review and local bundled image OCR. Evidence: OCR worker, WASM, and English data paths smoke-tested.
- [x] OCR byte/pixel bounds, approval gate, manual fallback. Evidence: typecheck/build pass.

## M4 — Release verification
- [x] `npm ci` — passed
- [x] `npm run typecheck` — passed
- [x] `npm run lint` — passed
- [x] `npm test` — 9 passed
- [x] `npm run build` — passed
- [ ] 320px/mobile and keyboard review — not completed in a real browser.
- [x] Nested path smoke: HTML, JS, CSS, OCR worker, English data all responded; engine invalid states tested
- [ ] Final product README and source notices

## M5 — Publish
- [x] Verified owner `richmondgoh8`; repository was absent before creation.
- [x] Pushed project-only source; Pages uses GitHub Actions.
- [x] Workflow `52229155476` passed build and deploy.
- [x] Live HTML, JS, CSS, OCR worker, and language asset returned HTTP 200.
- [x] Repository: https://github.com/richmondgoh8/sanctuary-forge — Site: https://hazelah.me/sanctuary-forge/
