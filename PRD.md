# Sanctuary Forge — Product requirements

## Goals
A static, local-first Diablo IV Barbarian Whirlwind comparison tool. The Upgrade tab is a numeric-only comparison of Whirlwind ranks and Maximum Resource against one baseline. The separate Total DPS tab uses the same transparent hit model multiplied by a user-measured Whirlwind hits-per-second rate and allows up to four equipment items. Secondary tools remain behind progressive disclosure.

## Exclusions
Non-Selig builds only. No Selig control, mapping, preset, or computation. No named boss hit presets, Tormented stack scaling, estimated Whirlwind hit rate, Dust Devils, damage over time, Overpower, automatic gear sync, accounts, or fixed enemy DR. Grandfather may be entered as a verified crit-only factor. The supplied player sheet is research context only, not a release preset or coefficient source.

## User flows
1. Upgrade contains only numeric inputs: current Whirlwind rank, Ramaladni roll, Maximum Resource, extra Whirlwind ranks, and extra Maximum Resource. It shows which gain is higher without item names, equipment cards, or paste actions.
2. Total DPS asks for an observed Whirlwind hits-per-second rate and uses the same factors plus a measured rank coefficient for absolute DPS. Blank required inputs remain distinct from numeric zero.
3. In Total DPS, each Paste equipment action creates one equipment entry. Extract the item name when readable, otherwise use a simple numbered Equipment name. The player can set any entry as Equipped. Recognized affixes apply automatically, and each entry has an optional Adjust stats editor. Ramaladni roll is entered once in the build inputs, not extracted from equipment. The entered build totals include that equipped item. When another reviewed item is selected as Equipped, derive the shared build by subtracting the original equipped item's extracted affixes and adding the selected item's affixes. Score every other reviewed item by replacing the selected item's affixes. A user-measured hits/sec value is required for each item setup whose attack speed differs.
4. Review each item's completeness, signed percent, rank, assumptions, and factor breakdown. Incomplete or invalid candidate suppresses overall winner; ties are <0.01 percentage points.
5. Optionally compare at each side's full Fury, explore marginal returns, or model one entered raw survival hit.
6. Paste clipboard text or a clipboard image from an item listing/tooltip, or choose an image from the clipboard fallback. Every paste action adds a separate equipment entry. Apply only recognized comparison-relevant English affixes automatically; omit item metadata, flavor text, weapon damage per hit, and attacks per second from the displayed affix list. Allow users to edit parsed values through Adjust stats. Manual entry remains usable on OCR failure; unsupported lines are omitted. OCR results may need correction and are not claimed to cover every listing layout, locale, or OCR result.
7. Copy a bounded versioned link containing canonical build fields and candidate names only. Imported valid state is previewed and only replaces saved state after explicit save.

## Fields and units
Baseline: Whirlwind rank (positive integer), rank mode (measured coefficient for absolute DPS; provisional rank curve in Upgrade), Strength (points), crit chance and vulnerable uptime (percentage points 0–100), additive general/crit/vulnerable pools (percentage points), separate crit/vulnerable gear pools (percentage points), editable crit/vulnerable bases and globals (positive multipliers), other global multiplier, Ramaladni roll (percentage points; zero when unused), Maximum Fury (points; used as current Fury for these comparisons), optional average weapon damage (damage units), and applicable physical bonus pool. Upgrade has only numeric extra-rank and extra-resource inputs. DPS equipment fields include an optional editable name, extracted affixes, and observed hits/sec when required. Survival: raw hit H >0, type, observed armor DR and matching resistance DR, up to five reductions, max/current Life, Barrier, hit scalar s≥0; DRs are fractions in [0,1).

## Damage formulas
Entered percentages are percentage points and are divided by 100 exactly once. Validate finite values, positive factors, positive integer ranks, probability bounds, Maximum Fury and valid resulting totals. Never round until display.

Provisional community rank model: `F(r)=1+0.10*(r−1)+0.05*floor(r/5)`. Same-weapon relative rank factor is `F(candidate)/F(baseline)` and requires no exact rank-one coefficient. Rank 29→32 is 4.40/4.05−1 = +8.641975…%. Measured coefficients are preferred when supplied on one consistent scale for both sides; never mix normalized and absolute values. Absolute hit estimate requires an independently supplied coefficient; do not hardcode 71%, 71.5%, or displayed 72% as exact rank-one damage.

Let `c=critChance/100`, `v=vulnerableUptime/100` (independent events); `A=1+otherAdditive/100`, `C=critAdditive/100`, `V=vulnerableAdditive/100`; `Pc=1+critGearPool/100`, `Pv=1+vulnerableGearPool/100`; `Pg=1+sum(applicable affixes explicitly classified in same general pool)/100`. Unknown/separate `[x]` effects are excluded; Physical only applies when hit is Physical. `Mc=critBase*critOnlyGlobal`; `Mv=vulnerableBase*vulnerableOnlyGlobal`. Historical editable defaults: 1.5 and 1.2.

`E=(1−c)(1−v)A + c(1−v)(A+C)McPc + (1−c)v(A+V)MvPv + cv(A+C+V)McPcMvPv`.

Strength factor: `1+Strength/1250` (sourced Barbarian model). Ramaladni: equipped `1+maximumFury*itemRollPercent/100`; otherwise 1. For the Upgrade and DPS flows, current Fury is treated as equal to Maximum Fury. Display sourced reference range 0.35–0.50% with its patch. Cited combat drain is 7% maximum Fury/sec; never infer sustained Fury from that. Relative index = comparable rank factor × Strength factor × Ramaladni factor × Pg × otherGlobal × E × weapon damage ratio when changed. Relative change = 100×(candidate index/baseline index−1). Weapon and speed changes invalidate normalized rank assumptions unless comparable measured coefficients and weapon inputs are provided. Absolute pre-defense hit estimate = weapon damage × measured coefficient/100 × applicable factors; omit when inputs missing. Total DPS = absolute pre-defense hit estimate × user-entered observed Whirlwind hits/sec. Do not estimate that rate from weapon speed or attack-speed bonus. No fixed enemy DR.

Upgrade and DPS compare each item at its own Maximum Fury. The UI does not request current Fury.

## Total DPS

The measured rate is user-entered and is not inferred from weapon speed or attack-speed bonus. Show no absolute DPS until weapon damage, a measured rank coefficient, the required hit factors, and observed hits/sec are entered. Candidate DPS uses the same observed rate and the candidate hit model.

## Survival formulas
`taken=(1−a)(1−r)Π(1−d)`, `postHit=H*s*taken`, `budget=L+B`, `margin=budget−postHit`, `scenarioEffectiveHP=budget/taken`, survives iff `margin>0`. Physical uses Physical Resistance. Equality fails. Missing observed reductions withhold verdict. Never ship 5678, 1136, universal 80% enemy DR, or named boss hits as defaults.

## Marginal returns
Use same engine. User selects supported stat and range. Skill ranks are discrete points, preserving larger rank-30 step. Fury comparisons use Maximum Fury. Find +1% by discrete rank search or monotonic continuous search; clearly report unreachable within range.

## UI, state, OCR
Dark readable original style, warm gold, system fonts, tabular numbers, no game art/copy. Upgrade uses a short numeric input panel beside a winner panel. DPS shows build inputs followed by a generic equipment list. Mobile stacks with no page-wide horizontal scroll, including 320px; review the 412px DPR 3 layout for Galaxy S24 Ultra. Provide an installable PWA manifest, 192px/512px app icons, safe-area viewport, and same-origin offline shell/runtime caching. Accessible field labels, visible focus, keyboard operation, chart text summary, primary touch targets ≥44px. States: empty fields, loading, invalid, incomplete, tie, result, import preview, OCR progress/failure, storage disabled/corrupt.

Storage key `sanctuary_forge_v1`; only validated build and candidate state persist. Catch unavailable/corrupt storage. Share codec `#v=1&b=<base64url JSON>` bounded and validated. Share canonical build/candidate names only; no screenshots, raw tooltip text, or object URL. Valid shared build takes priority over storage and only replaces saved state on user save.

Manual candidate text paste works independently. A single Paste equipment action creates a fresh equipment entry and accepts clipboard image/text; when clipboard access is unavailable, provide a paste field and image picker. Normal text-field paste remains normal. PNG/JPEG/WebP only, explicit byte and decoded pixel caps. Lazy-load Tesseract.js, one reusable browser worker, pinned worker/WASM/English files bundled with notices and base-aware URLs, no image network upload/runtime CDN. Revoke object URLs; terminate worker appropriately. Show progress/failure and manual fallback. Parser recognizes supported labels only, filters out unsupported and non-input lines, auto-applies recognized values, and provides an optional Adjust stats editor. Equipment items can be switched into the Equipped slot; all recognized equipment entries then compare against the currently selected item and winner summary ranks valid measured DPS results. Do not import Ramaladni power from equipment tooltips because it is entered in build inputs.

## Acceptance fixtures
- Identical complete candidates: 0.00%, tie.
- Strength 1250→2500: +50%.
- Rank 29→32 provisional: +8.642%; measured 100→110: +10%.
- At 100% crit and vulnerable, equal crit/vulnerable additive points give equal gains; at 0% crit, crit additive gives none.
- At 100% crit/vulnerable, +100 in crit pool 7000% gives 1/71; +100 in vulnerable pool 279% gives 1/3.79.
- Ramaladni 100 current /150 max /0.4%: +25 max Fury = 0% immediate; full Fury 150→175 = +6.25%.
- Hit 1000, 50% armor DR, 20% Physical Resistance: post-hit 400; Life 401 survives, Life 400 fails.
- Missing/incompatible/invalid never wins. Malformed link preserves saved state. OCR failure keeps manual entry; recognized values apply automatically and can be edited.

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
