# Sanctuary Forge product specification

## Product

Sanctuary Forge is a local-first Diablo IV Whirlwind Barbarian calculator with two focused tabs.

- **Upgrade** compares extra Whirlwind ranks with extra Maximum Resource. It contains numbers only: current rank, Ramaladni roll, Maximum Resource, extra ranks, and extra resource. Results show both percentage gains and the winner.
- **DPS** starts with a populated, editable midgame example build and a simulated average Whirlwind rate. Every **Paste equipment** action creates a new equipment entry. OCR reads the item name and supported affixes, applies those affixes automatically, and omits weapon damage-per-hit, weapon/attack speed, Ramaladni power, flavor text, and unsupported lines. The player can edit recognized values and choose which entry is equipped. Results compare all other entries against that one.

Ramaladni roll is entered in the build once. Equipment screenshots never overwrite it. Clipboard images are processed locally.

## Starter example and simulated rate

The initial build is an illustrative midgame example, not a verified build snapshot: Whirlwind rank 15; rank-one tooltip coefficient 72%; Strength 1,800; critical chance 50%; Vulnerable uptime 50%; all damage 150%; critical damage 120%; Vulnerable damage 60%; damage with Physical 20%; Maximum Resource 250; bludgeoning weapon damage 1,700; Ramaladni roll 0.4% (inside the 0.35–0.50% reference range). All visible fields are editable. The example follows current starter build stat priorities but the guide does not prescribe these exact totals.

DPS uses a fixed **2.5 hits per second** simulated average for every equipment entry. This is a historical community estimate for a two-handed mace setup, not current-patch frame calibration. It makes the page usable without requiring speed inputs; do not interpret differences caused by actual weapon or attack-speed breakpoints as modeled.

## Damage model

Percent inputs are percentage points. `rankFactor(r) = 1 + 0.10*(r−1) + 0.05*floor(r/5)` is a provisional community model. The 72% rank-one coefficient is a tooltip-based starting estimate, not a confirmed exact mechanic. Estimated hit damage is:

`weaponDamage × coefficient/100 × rankFactor(rank) × (1 + Strength/1250) × Ramaladni × other factors`

Ramaladni factor is `1 + MaximumResource × rollPercent/100` when the roll is above zero, otherwise 1. Both tabs treat current Fury as Maximum Resource. Estimated DPS is estimated hit damage × 2.5. Damage pools use the expectation formula in `src/engine/core.ts`; advanced global and gear-pool multipliers remain neutral internal defaults and are not exposed in the simplified UI. Critical and Vulnerable events are modeled as independent. Do not infer a confirmed in-game value from the estimate.

## State and privacy

Build and equipment state is validated in browser storage. Versioned share links include canonical inputs and equipment names only. Screenshots, raw OCR text, credentials, and image bytes are never stored in share links. OCR uses bundled Tesseract.js and bundled English data without runtime upload or CDN.

## Evidence registry

Observed 2026-12-28. Sources support build context or displayed values; they do not verify the editable starter totals or the simulated hit rate.

| Topic | Evidence | Status and scope |
|---|---|---|
| Midgame build context | [Mobalytics Whirlwind build](https://mobalytics.gg/diablo-4/builds/barbarian-whirl-wind-barb) | Current Season 16 page describes a level-70 Legendary starter for Torment 2–3. It does not publish the exact example totals above. |
| Starter affix priorities | [Icy Veins Whirlwind leveling guide](https://www.icy-veins.com/d4/guides/whirlwind-barbarian-leveling-build/) | Current Season 16 priorities include Strength, Critical Strike Chance, damage multipliers, and a strong two-handed Whirlwind weapon; no exact midgame stat sheet. |
| Whirlwind coefficient | [Wowhead Whirlwind tooltip](https://www.wowhead.com/diablo-4/skill/whirlwind-206435) | Current displayed value is 72% damage. Tooltip display is not independent coefficient calibration. |
| Simulated 2.5 hits/sec | [Community Whirlwind speed observations](https://www.reddit.com/r/D4Barbarian/comments/14cleg7/ww_and_attack_speed/) | Historical community observation for a two-handed hammer; not a current-patch average. |
| Ramaladni roll range | [D4Guides item reference](https://d4guides.gg/en/database/items/ramaladnis-magnum-opus) | Season 16 reference range 0.35–0.50%; users enter their own roll. |
| Patch context | [Blizzard patch notes](https://news.blizzard.com/en-us/article/24316980/diablo-iv-patch-notes) | Check current mechanics against the active build. |
| Deployment | [Vite static deployment](https://vite.dev/guide/static-deploy), [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) | Static nested-path hosting and deployment references. |

## Release acceptance

`npm ci`, typecheck, lint, tests, production build, browser review at desktop/320px/412px DPR 3, nested asset smoke check, and live Pages verification must pass before a release. Exact run evidence is kept in `checklist.md`.
