# Architecture

## Runtime

- `src/main.tsx` owns the two tabs, build inputs, paste flow, equipment selection, and result presentation.
- `src/engine/core.ts` contains pure validation and damage comparison math.
- `src/ocr/parser.ts` recognizes the supported affixes and item title. `src/ocr/reader.ts` runs bundled Tesseract.js locally.
- `src/state/store.ts` validates and saves build/equipment state and encodes bounded share links.
- `src/styles.css` defines responsive presentation.

## State contract

The baseline stores numeric build inputs and uses one internal provisional rank curve. Equipment entries store a display name and recognized affix deltas. Ramaladni roll belongs to the baseline and is never imported from equipment OCR. The app simulates 2.5 Whirlwind hits per second for every equipment option; this is a clearly labeled estimate, not an item-specific speed calculation.

Percentage inputs use percentage points. Required blanks remain distinct from zero. Clipboard data is untrusted; only allowlisted, modeled affixes update an equipment entry. State and share payloads never contain images or raw OCR text.

## Static deployment

Vite serves and builds under `/sanctuary-forge/`. PWA and OCR assets are bundled at that nested path; no runtime CDN or image upload is used.
