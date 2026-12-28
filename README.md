# Sanctuary Forge

A local-first Whirlwind Barbarian equipment calculator. Upgrade compares skill ranks with Maximum Resource. DPS compares pasted equipment against the selected equipped item.

## What it does

- Opens with an editable midgame example build.
- Shows a simulated average of about 2.5 Whirlwind hits per second for the DPS estimate.
- Pastes clipboard text or images into one new equipment entry per paste, names entries from readable tooltip titles, and compares supported affixes automatically.
- Keeps OCR local in the browser; unsupported stats can be corrected with **Adjust stats**.
- Works as an installable PWA and caches the app shell for offline reopening.

The starter values and hit rate are estimates, not a verified build or exact game calibration. Edit the build fields to match your character. Gear-specific Whirlwind speed breakpoints are not modeled.

## Run locally

Use Node 22 from `.nvmrc`:

```sh
npm ci
make run
```

Open `http://localhost:5173/sanctuary-forge/`. `make run PORT=5174` selects another port.

## Check changes

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run visual:review
```

The browser review checks desktop, 320px mobile, and 412px DPR 3 layouts, paste and image OCR, equipment selection, and PWA offline behavior. Screenshots go under `/tmp`.

## Privacy and limits

Images are processed with bundled Tesseract.js and English OCR data; they are not uploaded. The damage model uses a provisional Whirlwind rank curve, a tooltip-based rank-one coefficient, and a simulated average hit rate. See [PRD.md](PRD.md) for formulas, current evidence, and known limitations.

[Live site](https://hazelah.me/sanctuary-forge/)
