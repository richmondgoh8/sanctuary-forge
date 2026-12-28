# Design specification

## Layout and visual system
Use a warm, restrained forge palette: near-black charcoal canvas, raised slate panels, muted bronze borders, readable off-white text, warm gold accent, teal positive/complete, and coral invalid/warning. System sans fonts, tabular numerals for quantities, modest radii and spacing. No game art or copied game UI. Desktop: baseline in left column and candidates in right; explanation, marginal returns, survival, sources below. At narrow widths stack all sections. At 320px every control and result fits without document horizontal scrolling.

## Form behavior
Every input has a persistent label and unit; explain percentage points vs multipliers. Blank required values remain blank. Numeric fields accept deliberate edits without snapping; validate on blur and summarize errors near field and at result. Candidate cards show removed and gained affixes separately and expose reorder/add/remove. Boolean, multiplier, rank mode, and weapon damage changes are explicit replacement controls.

## Results and states
Show signed percentage with two decimals, rank, factor breakdown, and inline assumptions/evidence link. Below 0.01 percentage-point pairwise difference, label tie. Never show NaN/Infinity. Missing applicable fields yield “Incomplete” with exact missing input and no overall winner. Distinguish modeled direct-hit damage from sustained DPS. Full Fury scenario is clearly labeled. Absolute hit estimate only appears with independent coefficient and weapon damage.

Empty: concise setup prompt, no fabricated defaults for required stats. Loading: announce OCR progress. Error: preserve manual fields and show actionable recovery. Invalid: field-level explanation and no winner. Import: preview before save. Storage disabled: keep in memory and explain session-only. Corrupt storage: ignore safely and preserve usable fresh state.

## Accessibility
Use semantic sections/headings, associated labels, descriptive button names, keyboard-reachable reorder controls, visible focus, sufficient contrast, `aria-live` for result status, and textual summaries for charts. Primary touch targets at least 44px. Keyboard checks: Tab through every field/action, reorder candidates, operate chart choices, dismiss/help dialogs, and confirm focus never disappears. Verify at 320px and desktop widths; no chart-only information.

## Tooltip review
Text/image ingestion never changes totals directly. List each original line with suggested field, units, editable proposed value, and per-line approval. Unknown lines remain visible. Mark OCR confidence as a heuristic. Failed or unsupported images keep manual comparison active.
