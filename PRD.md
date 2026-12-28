# Sanctuary Forge — Product requirements

## Goals
A static, local-first Diablo IV Barbarian Whirlwind item comparator. Compare two to four gear replacements against one baseline; show modeled change in direct Whirlwind hit damage with transparent factor math. Secondary workflows: marginal returns, entered-hit survival, manual tooltip entry/review, local screenshot OCR, and share links.

## Exclusions
Non-Selig builds only. No Selig control, mapping, preset, or computation. No named boss hit presets, Tormented stack scaling, total DPS, Dust Devils, damage over time, Overpower, automatic gear sync, accounts, or fixed enemy DR. Grandfather may be entered as a verified crit-only factor. The supplied player sheet is research context only, not a release preset or coefficient source.

## User flows
1. Enter baseline stats and optionally measured rank/weapon data. Blank required inputs remain distinct from numeric zero.
2. Start with two candidates; name, slot, reorder, add up to four, or remove. Enter signed affixes removed and gained; candidate math is baseline minus removed plus gained. Booleans, factors, and weapon damage use explicit replacement semantics, never subtraction.
3. Review each candidate's completeness, signed percent, rank, assumptions, and factor breakdown. Incomplete or invalid candidate suppresses overall winner; ties are <0.01 percentage points.
4. Optionally compare at each side's full Fury, explore marginal returns, or model one entered raw survival hit.
5. Paste/type tooltip text or drop/select an image. Review every parsed line and explicitly approve before applying. Manual entry remains usable on OCR failure.
6. Copy a bounded versioned link containing canonical build fields and candidate names only. Imported valid state is previewed and only replaces saved state after explicit save.

## Fields and units
Baseline: Whirlwind rank (positive integer), rank mode (provisional normalized or measured coefficient), Strength (points), crit chance and vulnerable uptime (percentage points 0–100), additive general/crit/vulnerable pools (percentage points), separate crit/vulnerable gear pools (percentage points), editable crit/vulnerable bases and globals (positive multipliers), other global multiplier, Ramaladni toggle and actual item roll (percentage points), current/max Fury (points), optional average weapon damage (damage units), and applicable physical bonus pool. Candidate fields: name, slot, affix deltas (percentage points or points by stat), optional explicit replacement rank/measurement, replacement bools/factors, weapon damage replacement, current Fury override, and max Fury. Survival: raw hit H >0, type, observed armor DR and matching resistance DR, up to five reductions, max/current Life, Barrier, hit scalar s≥0; DRs are fractions in [0,1).

## Damage formulas
Entered percentages are percentage points and are divided by 100 exactly once. Validate finite values, positive factors, positive integer ranks, probability bounds, current Fury ≤ maximum, and valid resulting totals. Never round until display.

Provisional community rank model: `F(r)=1+0.10*(r−1)+0.05*floor(r/5)`. Same-weapon relative rank factor is `F(candidate)/F(baseline)` and requires no exact rank-one coefficient. Rank 29→32 is 4.40/4.05−1 = +8.641975…%. Measured coefficients are preferred when supplied on one consistent scale for both sides; never mix normalized and absolute values. Absolute hit estimate requires an independently supplied coefficient; do not hardcode 71%, 71.5%, or displayed 72% as exact rank-one damage.

Let `c=critChance/100`, `v=vulnerableUptime/100` (independent events); `A=1+otherAdditive/100`, `C=critAdditive/100`, `V=vulnerableAdditive/100`; `Pc=1+critGearPool/100`, `Pv=1+vulnerableGearPool/100`; `Pg=1+sum(applicable affixes explicitly classified in same general pool)/100`. Unknown/separate `[x]` effects are excluded; Physical only applies when hit is Physical. `Mc=critBase*critOnlyGlobal`; `Mv=vulnerableBase*vulnerableOnlyGlobal`. Historical editable defaults: 1.5 and 1.2.

`E=(1−c)(1−v)A + c(1−v)(A+C)McPc + (1−c)v(A+V)MvPv + cv(A+C+V)McPcMvPv`.

Strength factor: `1+Strength/1250` (sourced Barbarian model). Ramaladni: equipped `1+currentFury*itemRollPercent/100`; otherwise 1. Display sourced reference range 0.35–0.50% with its patch. Cited combat drain is 7% maximum Fury/sec; never infer sustained Fury from that. Relative index = comparable rank factor × Strength factor × Ramaladni factor × Pg × otherGlobal × E × weapon damage ratio when changed. Relative change = 100×(candidate index/baseline index−1). Weapon and speed changes invalidate normalized rank assumptions unless comparable measured coefficients and weapon inputs are provided. Absolute pre-defense hit estimate = weapon damage × coefficient/100 × applicable factors; omit when inputs missing. No fixed enemy DR.

Candidate current Fury defaults to min(baseline current Fury, candidate max Fury), unless overridden. Full-Fury scenario sets baseline and each candidate to its own maximum and applies consistently to both ratio sides.

## Survival formulas
`taken=(1−a)(1−r)Π(1−d)`, `postHit=H*s*taken`, `budget=L+B`, `margin=budget−postHit`, `scenarioEffectiveHP=budget/taken`, survives iff `margin>0`. Physical uses Physical Resistance. Equality fails. Missing observed reductions withhold verdict. Never ship 5678, 1136, universal 80% enemy DR, or named boss hits as defaults.

## Marginal returns
Use same engine. User selects supported stat and range. Skill ranks are discrete points, preserving larger rank-30 step. Separate current and max Fury. Find +1% by discrete rank search or monotonic continuous search; clearly report unreachable within range.

## UI, state, OCR
Dark readable original style, warm gold, system fonts, tabular numbers, no game art/copy. Desktop baseline left/candidates right then explanation, marginal returns, survival, sources. Mobile stacks with no page-wide horizontal scroll, including 320px. Accessible field labels, visible focus, keyboard operation, chart text summary, primary touch targets ≥44px. States: empty fields, loading, invalid, incomplete, tie, result, import preview, OCR progress/failure, storage disabled/corrupt.

Storage key `sanctuary_forge_v1`; only validated state and explicitly confirmed tooltip text persist. Catch unavailable/corrupt storage. Share codec `#v=1&b=<base64url JSON>` bounded and validated. Share canonical build/candidate names only; no screenshots, raw tooltip text, or object URL. Valid shared build takes priority over storage and only replaces saved state on user save.

Manual candidate text paste works independently. Targeted candidate cards accept image paste, drag/drop, file picker; normal text-field paste remains normal. PNG/JPEG/WebP only, explicit byte and decoded pixel caps. Lazy-load Tesseract.js, one reusable browser worker, pinned worker/WASM/English files bundled with notices and base-aware URLs, no image network upload/runtime CDN. Revoke object URLs; terminate worker appropriately. Show progress/failure and manual fallback. Parser recognizes supported labels only, preserves unknown lines, shows original/suggested field/unit/editable value; confidence heuristic; explicit approval required before applying.

## Acceptance fixtures
- Identical complete candidates: 0.00%, tie.
- Strength 1250→2500: +50%.
- Rank 29→32 provisional: +8.642%; measured 100→110: +10%.
- At 100% crit and vulnerable, equal crit/vulnerable additive points give equal gains; at 0% crit, crit additive gives none.
- At 100% crit/vulnerable, +100 in crit pool 7000% gives 1/71; +100 in vulnerable pool 279% gives 1/3.79.
- Ramaladni 100 current /150 max /0.4%: +25 max Fury = 0% immediate; full Fury 150→175 = +6.25%.
- Hit 1000, 50% armor DR, 20% Physical Resistance: post-hit 400; Life 401 survives, Life 400 fails.
- Missing/incompatible/invalid never wins. Malformed link preserves saved state. OCR failure keeps manual entry; unapproved values never affect totals.

## Evidence registry
Observed 2026-12-28 unless otherwise noted. Links are evidence leads; scope is deliberately limited.
- Blizzard patch notes: https://news.blizzard.com/en-us/article/24316980/diablo-iv-patch-notes — historical/current patch index; verified publication page; mechanics require per-patch check.
- Gear multiplier stacking: https://news.blizzard.com/en-us/article/24267729/prepare-for-the-reckoning-lord-of-hatred-draws-near — Blizzard patch/expansion context, not automatic confirmation of every pool; verified page.
- Strength and Ramaladni: https://news.blizzard.com/en-us/article/24295394/celebrate-30-years-of-diablo-in-season-of-hell-s-legacy — page includes 3.2.1 and referenced season material; verify patch-specific mechanic and item roll before promoting. Status historical/needs calibration.
- Historical crit/vulnerable defaults: https://news.blizzard.com/en-us/article/24014289/master-your-power-in-season-of-blood — historical only, editable defaults 1.5/1.2.
- Defense overhaul: https://news.blizzard.com/en-us/article/24244465/vanquish-the-lesser-evils-in-season-of-divine-intervention — patch 2.5.0 context; observed/resistance DR must be user-entered.
- Historical Whirlwind weapon-speed caveat: https://news.blizzard.com/en-us/article/24196854/diablo-iv-patch-notes-2-2 — historical, calibration lead.
- Community fifth-rank observations: https://us.forums.blizzard.com/en/d4/t/ranks-to-skill-dimishing-returns-point/272004 ; https://www.reddit.com/r/diablo4/comments/1t2sgxs — community/provisional, not confirmed.
- Tooltip/client leads: https://www.wowhead.com/diablo-4/skill/whirlwind-206435 ; https://github.com/DiabloTools/d4data — displayed/localized values do not prove runtime coefficient.
- Ramaladni reference: https://d4guides.gg/en/database/items/ramaladnis-magnum-opus — season 16, reference 0.35–0.50%; verify user item and patch.
- Player sheet: https://docs.google.com/spreadsheets/d/105tKVKRwaX-y5XBSdrmqwKvJ6H4GVrSvUl4exF_v6LQ/edit — uses Selig and 0.65% Ramaladni; ranks 40/50 values 379/458 align after rounding with provisional pattern, but establish neither exact coefficient nor launch preset.
- Additional research: https://maxroll.gg/d4/resources/in-depth-damage-guide — research lead.
- Deployment: https://vite.dev/guide/static-deploy ; https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages — deployment references, verified 2026-12-28.

## Milestones and done
M1 documents/scaffold/dependencies; M2 validated pure engine, manual comparison/chart/survival; M3 persistence/share/OCR; M4 all release checks, mobile/keyboard/invalid/nested asset review, final README; M5 create/reuse remote, push, Actions Pages config, live verification. Done means all required commands pass, all acceptance fixtures pass, no unresolved runtime/build errors, deployment/assets respond, and calibration limitations are visible.
