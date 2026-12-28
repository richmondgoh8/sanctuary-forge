# Sanctuary Forge

Sanctuary Forge compares Diablo IV Barbarian Whirlwind gear against your current build. Upgrade shows Whirlwind rank versus Maximum Fury gains; Total DPS multiplies the modeled hit by a Whirlwind hits-per-second rate you measured in game. The app runs statically in your browser; images are processed locally.

## Features

- One item by default, with optional additional item cards
- Upgrade tab compares Whirlwind ranks versus Maximum Resource
- Total DPS from a user-measured Whirlwind hits-per-second rate
- Provisional and measured Whirlwind rank comparisons
- Automatic equipment affix comparison, Fury scenarios, and weapon ratios
- Marginal rank chart and entered-hit survival sandbox
- Local tooltip text and image OCR with editable recognized affixes
- Validated browser storage and versioned share links

## Development

Use Node 22 (`.nvmrc`) and npm:

```sh
npm ci
npx playwright install chromium
make run
npm run visual:review
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

`npm run visual:review` opens the local app in Chromium at desktop, 320px, and 412px widths. It checks browser errors, horizontal overflow, clipboard text and image OCR, equipment naming and switching, PWA manifest/service-worker behavior, and offline reload; screenshots are saved under `/tmp`.

`make run` stops any process using port 5173, then starts a fresh Vite dev server there. Override the port with `make run PORT=5174`.

## Install on Android

Open the live site in Chrome on the phone, then use **Install app** or **Add to Home screen** from Chrome’s menu. Sanctuary Forge uses a standalone display, safe-area-aware mobile layout, and a service worker that caches the app shell and same-origin assets for offline reopening after a visit. Clipboard image paste requires a secure context and Android/Chrome clipboard permission.

## Example

At the same weapon configuration, provisional rank 29 to 32 compares `F(32)/F(29) = 4.40/4.05`, about `+8.642%`. This is a community model, not a verified game coefficient.

## Limitations and privacy

Absolute DPS is only shown when a measured rank coefficient, weapon damage, required damage inputs, and observed Whirlwind hits per second are supplied. Critical and vulnerable events are modeled as independent. Historical defaults and community rank behavior are labeled and editable. No enemy DR is applied. Selig and boss presets are excluded. No account or server is used. State remains in browser storage; share links contain build fields and candidate names. Screenshots and unconfirmed tooltip text are not shared. OCR uses bundled local assets.

## Sources

See [PRD.md](PRD.md) for the dated evidence registry, exact URLs, calibration requirements, scope, and acceptance fixtures. Verify mechanics against the current patch before relying on a calculation.

## Site

https://hazelah.me/sanctuary-forge/ (verified after the GitHub Pages workflow completed successfully).
