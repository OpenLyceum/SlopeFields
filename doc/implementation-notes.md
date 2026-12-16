# Implementation notes — Slope Fields

Developer-facing architecture notes for `slope-fields`.

## Architecture

Three screens under `src/slope-field/`, `src/euler/`, and `src/growth-models/`. Models own
state and `step` / `reset`; views observe Properties and never integrate physics beyond
reading model outputs or invoking the shared pure solvers.

- Entry point: `src/main.ts` imports `./brand.js` first (`main → brand → splash → assert → init`),
  registers `SlopeFieldScreen`, `EulerScreen`, and `GrowthModelsScreen`, and wires Visual
  (Projector Mode, Interactive Highlights), Simulation (`SlopeFieldsPreferencesNode`), and
  Language (dynamic locale) preferences.
- Theme, constants, and strings: `src/SlopeFieldsColors.ts`, `src/SlopeFieldsConstants.ts`,
  `src/SlopeFieldsNamespace.ts`, and `src/i18n/StringManager.ts` (English, Spanish, French).
- Preferences shell: `src/preferences/SlopeFieldsPreferencesModel.ts`,
  `src/preferences/SlopeFieldsPreferencesNode.ts`, and
  `src/preferences/slopeFieldsQueryParameters.ts` (simulation tab wired; no sim-specific
  preferences or public query parameters yet).

### Screen and shared modules

- `src/slope-field/`: `SlopeFieldScreen.ts`, `model/SlopeFieldModel.ts`, `view/SlopeFieldScreenView.ts`, `view/SlopeFieldKeyboardHelpContent.ts`
- `src/euler/`: `EulerScreen.ts`, `model/EulerModel.ts`, `view/EulerScreenView.ts`, `view/EulerKeyboardHelpContent.ts`
- `src/growth-models/`: `GrowthModelsScreen.ts`, `model/GrowthModelsModel.ts`, `view/GrowthModelsScreenView.ts`, `view/GrowthModelsKeyboardHelpContent.ts`
- `src/common/model/`: `EquationLibrary.ts` (ODE catalog + marching-squares isoclines), `odeSolvers.ts` (Euler, Heun, RK4, `integrate`, `traceSolution`), `GrowthModels.ts` (autonomous rates, equilibria, closed forms, characteristic times)
- `src/common/`: `LessonView.ts`, `SlopeFieldNode.ts`, `SlopeFieldsScreenSummaryContent.ts`, `SlopeFieldsPanel.ts`, `SlopeFieldsButtonOptions.ts`, `SlopeFieldsScreenIcons.ts`

### LessonView (shared with Calculus I)

`src/common/LessonView.ts` is the canonical lesson scaffold shared file-for-file with Limit
Explorer, Mean Value Theorem, Riemann Sum Builder, and Related Rates (sim-prefix imports
only). It owns the titled layout (plot left, panel right, notes under the plot), control
factories, `Plot` / `PlotHandle`, screen-summary wiring via
`src/common/SlopeFieldsScreenSummaryContent.ts`, and `pdomOrder` via `finish()`. **Do not
edit it only in this repo** — change one copy and propagate.

### SlopeFieldNode

`src/common/SlopeFieldNode.ts` draws the entire field as **one** `Path` Shape (no
per-segment nodes). `update(plot, f, domain, density, scale)` rebuilds that Shape: a
`density × rows` grid of cell centers, each a short segment in the view-space direction of
\((1, f)\) so unequal \(x\)/\(y\) pixel scales still look right. Huge \(|f|\) (`> HUGE_SLOPE`)
draws a vertical tick.

### Redraw strategy

Each screen view Multilinks model Properties (and `localeProperty`) to a private `redraw()`:

1. `plot.setDomain(...)` (no-op when the domain / ticks / locale key is unchanged).
2. Detach the reusable `SlopeFieldNode` if present, `plot.clear()` the drawing layer (handles persist).
3. Rebuild field / curves / overlays / labels into `plot.layers`.
4. `handle.place(...)` for grab points.

Euler rebuilds its step `GridBox` on the same path. Growth Models rebuilds parameter sliders
when the model id changes, and redraws a second `Plot` for the phase line under the notes.

## Accessibility

- **Screen summaries:** `src/common/SlopeFieldsScreenSummaryContent.ts` is instantiated by
  `LessonView` for all three screens with per-screen play-area, control-area, interaction-hint,
  and live `currentDetailsContent` `DerivedProperty` strings.
- **PDOM order:** `LessonView.finish` wraps `[this.plot, controls, notes, resetButton]` in a
  child `Node` with `pdomOrder` (never setting `pdomOrder` on `ScreenView`).
- **Keyboard dragging and help:** `PlotHandle` supports arrow/WASD keys with Shift fine steps
  (`shiftDragDelta: 0.25`). Per-screen `*KeyboardHelpContent` classes document moving the
  initial point (Slope Field), start point and \(x_\mathrm{end}\) handle (Euler), and \(y_0\)
  handle (Growth Models), alongside combo-box, slider, and basic-action sections. Actions
  such as Keep / Clear / Step / Halve \(h\) and the harvesting extinction warning emit
  accessible context responses.

## Disposal

- `SlopeFieldModel.dispose()`, `EulerModel.dispose()`, and `GrowthModelsModel.dispose()`
  dispose every owned Property (and `pinnedCurves` on `SlopeFieldModel`).
- `PlotHandle` inside `src/common/LessonView.ts` is file-private and listed under Compliance
  carve-outs in `AGENTS.md`.

## Testing and tooling

Requires Node `>=26`, TypeScript 7, Biome, Knip, and dependency-cruiser.

- Model and view unit tests: `tests/equationLibrary.test.ts`, `tests/odeSolvers.test.ts`,
  `tests/slopeField.test.ts`, `tests/euler.test.ts`, `tests/growthModels.test.ts`,
  `tests/growthModelsScreen.test.ts`, `tests/screenViews.test.ts`.
- Disposal regression: `tests/memory-leak.test.ts` (`describeDisposalLeaks` for all three screen models).
- Browser, soak, and fuzz tests: `tests/browser/keyboard.spec.ts`,
  `tests/soak/headless.soak.ts`, `tests/soak/browser.spec.ts`, `tests/fuzz/fuzz.spec.ts`.
- Guard tests: `tests/architecture.node-test.ts`, `tests/biome-plugins.node-test.ts`.
