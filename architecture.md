# Architecture

## Modules
`src/engine/` contains pure validation, rank/damage/comparison/survival/marginal math; no browser APIs. `src/state/` owns canonical types, defaults, storage validation and fragment codec. `src/ocr/` owns file bounds, parser, lazy worker lifecycle and review proposals. `src/evidence/` owns source registry and assumption metadata. `src/ui/` contains Preact components and accessible SVG chart. `src/styles.css` is compiled plain CSS. `src/main.tsx` mounts and coordinates state.

## Contracts and units
All entered percentages are percentage points; fractions are used only after conversion at engine boundary. Factors are positive multipliers. Fury, Life, Strength and weapon damage are nonnegative numeric points/units. Required blanks are `null`/absent, never zero. Engine results are discriminated `complete | incomplete | invalid`; finite outputs only.

Candidate replacement: additive affix fields are `baseline - removed + gained`; candidate-only explicit replacement fields (booleans, multipliers, rank mode/coefficient, weapon damage) override baseline as an operation. Do not subtract booleans or factors. Unknown and separate [x] effects are not placed in Pg. Scenario current Fury is resolved independently for baseline and each candidate, with explicit override highest priority and full-Fury scenario next.

## Evidence registry
Each record includes exact URL, observation date, patch/build, status enum (`verified`, `historical`, `community`, `user-entered`, `unverified`), and scope/caveat. Evidence does not silently alter calculations; user-editable assumptions are displayed.

## State and sharing
Version-1 state contains baseline, candidates and scenario. Storage key `sanctuary_forge_v1` stores validated state plus explicitly confirmed tooltip text only. Fragment codec is bounded `#v=1&b=<base64url JSON>`; serialization allowlists canonical fields and names. Decode size/schema/range checks before state use. Valid imported state takes preview priority but does not overwrite storage without explicit save. Screenshot bytes, raw unconfirmed text, object URLs, and credentials never serialize.

## OCR lifecycle
Accept PNG/JPEG/WebP with explicit compressed-byte and decoded-pixel caps. File/object URL is temporary. Lazy load pinned worker, WASM and English assets using `import.meta.env.BASE_URL`. Keep at most one reusable worker; emit progress; terminate on disposal; revoke object URLs. OCR output is untrusted text; parser proposals require review and approval before dispatch to state changes. No runtime CDN or upload.

## Deployment
Vite `base: '/sanctuary-forge/'`; workflows build and test on PR/main and deploy only passing main artifacts with `pages: write` and `id-token: write` on deploy job. Smoke nested output and OCR paths before publishing.
