# Design specification

## Upgrade

Show only five numeric rows: current Whirlwind rank, Ramaladni roll, Maximum Resource, extra Whirlwind ranks, and extra Maximum Resource. Place the two percentage results and the winning takeaway beside the inputs on desktop; stack them on narrow screens. Do not show equipment names or paste controls.

## DPS

Use a two-column desktop layout: editable example build on the left and total DPS/equipment comparisons on the right. The example values are populated and labeled as estimates. Show one simulated average hit-rate line, not attack-speed or weapon-speed inputs. Start the equipment list empty with one **Paste equipment** action. Each paste creates an entry, names it from the tooltip title when readable, applies supported affixes, and exposes **Adjust stats** for corrections. The player can mark one entry **Equipped**; show each other entry’s DPS change and the best pick.

Do not show rank-mode selection, Fury sustain fields, target-condition toggles, optional damage pools, or a More tools and assumptions section.

## Visual and accessibility

Use the existing charcoal and gold palette, readable system type, tabular numeric results, persistent labels, visible focus, and touch targets at least 44px. At 320px and 412px widths, stack sections without horizontal page overflow. OCR progress and results use a live status region. The UI must label both the midgame inputs and simulated hit rate as estimates.
