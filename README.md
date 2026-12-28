# Sanctuary Forge

Sanctuary Forge compares two to four Diablo IV Barbarian Whirlwind gear replacements against a baseline. It reports modeled direct-hit damage changes and the factors behind them. The app runs statically in your browser; images are processed locally.

## Features

- Provisional and measured Whirlwind rank comparisons
- Explicit candidate affix gains/losses, Fury scenario, and weapon ratio
- Marginal rank chart and entered-hit survival sandbox
- Local tooltip text review and screenshot OCR
- Validated browser storage and versioned share links

## Development

Use Node 22 (`.nvmrc`) and npm:

```sh
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

## Example

At the same weapon configuration, provisional rank 29 to 32 compares `F(32)/F(29) = 4.40/4.05`, about `+8.642%`. This is a community model, not a verified game coefficient.

## Limitations and privacy

The result is a modeled direct hit, not sustained DPS. Critical and vulnerable events are modeled as independent. Historical defaults and community rank behavior are labeled and editable. No enemy DR is applied. Selig and boss presets are excluded. No account or server is used. State remains in browser storage; share links contain build fields and candidate names. Screenshots and unconfirmed tooltip text are not shared. OCR uses bundled local assets.

## Sources

See [PRD.md](PRD.md) for the dated evidence registry, exact URLs, calibration requirements, scope, and acceptance fixtures. Verify mechanics against the current patch before relying on a calculation.

## Site

https://hazelah.me/sanctuary-forge/ (verified after the GitHub Pages workflow completed successfully).
