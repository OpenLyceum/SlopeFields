# Slope Fields — Implementation Notes

How the three ODE screens share pure solver modules and the Calculus lesson shell, batch direction
fields into a single `Path`, and gate Euler's analytical comparison behind a prediction. Equations,
ranges and defaults are in [model.md](./model.md).

## Architecture

| Folder | Screen | Model | View |
|---|---|---|---|
| `src/slope-field/` | Slope Field | `SlopeFieldModel` | `SlopeFieldScreenView` |
| `src/euler/` | Euler's Method | `EulerModel` | `EulerScreenView` |
| `src/growth-models/` | Growth Models | `GrowthModelsModel` | `GrowthModelsScreenView` |

- `src/common/model/EquationLibrary.ts`: 8-ODE catalog (formulas, closed forms, equilibria, windows)
  and marching-squares isocline extractor (`f(x, y) = c`).
- `src/common/model/odeSolvers.ts`: fixed-step Euler, Heun and RK4, end-shortened `integrate`, and
  bidirectional RK4 `traceSolution`.
- `src/common/model/GrowthModels.ts`: exponential, Newton cooling, logistic and constant-harvesting
  rate laws, equilibria, closed forms and characteristic times.
- `src/common/SlopeFieldNode.ts`: single-`Path` direction-field renderer shared across screens.
- `src/common/LessonView.ts`, `GatedNode.ts` and `model/Prediction.ts`: shared Calculus lesson
  scaffold, evidence gate and commitment helper kept in sync with `LimitExplorer`,
  `MeanValueTheorem`, `RiemannSumBuilder` and `RelatedRates`.

## Key design decisions

- **Single-`Path` direction field (`SlopeFieldNode`).** At `31 × 31` density a field has nearly
  1000 segments; building one Scenery `Line` per cell would bloat scene-graph bounds and GC on
  every slider drag. `SlopeFieldNode.update(...)` builds one combined `Shape` in view-space
  coordinates (so unequal `x`/`y` pixel scales still produce equal-length segments) and clamps
  `|f| > HUGE_SLOPE` to vertical ticks.
- **Predict-then-reveal on Euler's Method (`Prediction` + `GatedNode`).** `EulerModel` asks whether
  Euler lands `above`, `on` or `below` `y_exact(x_end)` before revealing the Exact checkbox, exact
  curve, exact table column, global error readouts and the Heun/RK4 overlays (RK4 is close enough to
  the exact curve to give the answer away). Changing the equation, `(x₀, y₀)` or `x_end`
  re-arms the prediction; changing step size `h` or toggling Heun/RK4 leaves the gate open so
  students can watch error halve/quarter with `h`. If the exact solution ends before `x_end`,
  `landing` is `null`: the prompt says so, the answer buttons are disabled and the gate is open.
- **Single-branch exact overlays and numerical harvesting extinction.** On Slope Field, closed-form
  overlays stop at vertical asymptotes (e.g. logistic blow-up for `y₀ < 0`) so only the branch
  through `(x₀, y₀)` is drawn. On Growth Models, logistic harvesting has no unified elementary
  closed form across `H ≶ rK/4`, so `GrowthModelsModel` integrates with RK4 (`h = t_max / 600`),
  clips at `y = 0`, and searches out to `t = 200` (`GROWTH_EXTINCTION_TIME_CAP`) to report finite
  extinction times beyond the plotted window.
- **Fixed axes during a drag.** The Growth Models `y`-window depends on `y₀`, so it is held while the
  initial-value handle is dragged and refitted on release.
- **`LessonView.ts`, `Prediction.ts` and `GatedNode.ts` stay synced across the five Calculus sims.**
  Edit in one repo and propagate to the other four.

## Redraw and accessibility

- Screen views rebuild `plot.layers` inside a single `Multilink` (`setDomain` no-ops when domain,
  ticks and locale are unchanged; `SlopeFieldNode` and `PlotHandle` instances persist across
  `plot.clear()`). Growth Models mounts a second `Plot` below the notes for the autonomous `f(y)`
  phase line.
- `SlopeFieldsScreenSummaryContent` describes live ODE state, solver errors and equilibria. On
  Euler's Method the question, verdict, current step and readouts are PDOM paragraphs, and answering
  emits the verdict as an accessible context response; `PlotHandle` supports arrow/WASD keys (`shiftDragDelta: 0.25`), and
  Keep/Clear/Step/Halve `h` plus harvesting extinction emit accessible context responses.

## Query parameters and preferences

Declared in `src/preferences/slopeFieldsQueryParameters.ts`:

| Parameter | Type | Default | Effect |
|---|---|---|---|
| `equation` | string (`x`, `y`, `xMinusY`, `xy`, `logistic`, `sinX`, `riccati`, `circle`) | `logistic` | Startup equation on the Slope Field screen; `SlopeFieldScreen` passes it to `SlopeFieldModel`, so Reset All returns to it. Startup-only: the equation combo box already changes it live. |
| `predictFirst` | boolean | `true` | Seeds `SlopeFieldsPreferencesModel.predictFirstProperty` (Preferences → Simulation). When off, `EulerScreenView` treats the prediction as answered: the exact curve, exact column, errors and Exact checkbox are available at once and the predict prompt is hidden. Live. |

## Testing

- `tests/equationLibrary.test.ts` and `tests/odeSolvers.test.ts` — closed forms vs derivatives,
  marching-squares isoclines, and Euler/Heun/RK4 convergence orders and end-step shortening.
- `tests/slopeField.test.ts`, `tests/euler.test.ts`, `tests/growthModels.test.ts`,
  `tests/growthModelsScreen.test.ts` and `tests/prediction.test.ts` — pinned curves, single-branch
  exact overlays, Euler prediction gating, harvesting bifurcation (`H ≶ rK/4`) and extinction time.
- `tests/preferences.test.ts` — query-parameter defaults, `predictFirst` reset, and the startup
  equation surviving Reset All.
- `tests/screenViews.test.ts` and `tests/memory-leak.test.ts` — constructs all three `ScreenView`s
  and checks WeakRef/GC disposal on all three screen models.
- `tests/browser/keyboard.spec.ts` (`npm run test:browser`) — Playwright keyboard, PDOM and pointer-drag checks
  across all three screens.
