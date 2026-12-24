# AGENTS.md — Slope Fields

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

Slope Fields (`slope-fields`) is a Calculus II simulation of first-order ODEs \(y' = f(x,y)\).

- **Slope Field:** pick an equation from the library. Drag the initial point (arrow keys work). The field is one `Path`; optional exact curve, equilibria, and isocline overlays. Keep / Clear pins solution curves through other starts.
- **Euler's Method:** step or play Euler from \((x_0,y_0)\) to \(x_\mathrm{end}\) with preset step sizes. Compare with Heun and RK4; a compact step table and error readout sit under the plot. Halving \(h\) lands on the next smaller preset.
- **Growth Models:** exponential, Newton's cooling, logistic, and logistic with harvesting. Parameter sliders, optional direction field and equilibria, and a phase line \(f(y)\) vs \(y\). Harvesting past \(rK/4\) has no equilibria and a numerical extinction time.

## Key files

| File | Purpose |
|---|---|
| `src/SlopeFieldsColors.ts` | All `ProfileColorProperty` instances |
| `src/SlopeFieldsConstants.ts` | Layout, field, Euler, and growth defaults / ranges |
| `src/SlopeFieldsNamespace.ts` | Namespace for color property names |
| `src/i18n/StringManager.ts` | Singleton localized string accessor |
| `src/common/LessonView.ts` | Shared Calculus lesson scaffold (identical with Limit Explorer / Mean Value Theorem apart from the sim prefix). **Do not edit here and leave the others stale — change in one sim and copy.** |
| `src/common/SlopeFieldNode.ts` | Single-`Path` slope / direction field |
| `src/common/model/EquationLibrary.ts` | ODE catalog + isocline marching squares |
| `src/common/model/odeSolvers.ts` | Euler / Heun / RK4, `integrate`, `traceSolution` |
| `src/common/model/GrowthModels.ts` | Autonomous growth rates, equilibria, closed forms |
| `src/slope-field/` | Slope Field screen model / view / keyboard help |
| `src/euler/` | Euler's Method screen |
| `src/growth-models/` | Growth Models screen |
| `tests/screenViews.test.ts` | Constructs each `ScreenView` (guards `this`-before-`super`) |
| `tests/browser/keyboard.spec.ts` | Keyboard / PDOM regressions for all three screens |

## Numerics

- **RK4 tracing (`traceSolution`):** steps stop when \(y\) is non-finite, \(|y| > 10^6\), or \(y\) leaves the viewing window expanded by 50% of its height (cap 20 000 steps). An equation with a `singularY` (\(y' = -x/y\) at \(y = 0\)) also ends the trace there: steps shorten on the approach and never cross the line. Slope Field solutions use \(h = (x_\max - x_\min)/400\).
- **Euler step shortening:** the last step is shortened so \(x_N = x_\mathrm{end}\) exactly; `stepCount` is \(\lceil(x_\mathrm{end}-x_0)/h\rceil\).
- **Harvesting threshold:** equilibria exist for \(H < rK/4\); one semistable at \(K/2\) when equal; none when \(H > rK/4\). The harvested curve is RK4 (`GROWTH_RK4_DIVISOR`); extinction time is interpolated at the first non-positive sample (search past \(t_\max\) up to `GROWTH_EXTINCTION_TIME_CAP` if needed).

## Predict, then reveal

Euler's Method asks whether Euler will finish above, on or below the exact solution at x_end. The exact curve, the exact column, the errors, the Heun and RK4 overlays and their checkboxes wait behind the gate. When the exact solution ends before x_end (`exactReachesEndProperty` is false) nothing is asked or judged and the gate is open. A new equation, start or x_end asks again; a new step size does not.

`src/common/model/Prediction.ts` (the commitment and its verdict, judged when made; listed properties re-arm it) and `src/common/GatedNode.ts` (hides the evidence, on screen and in the PDOM, behind a dashed placeholder of the same size) are shared by the math sims. Keep the copies identical apart from the Colors import, and copy a fix to every sim that has them.

## Query parameters and preferences

`?equation=<id>` picks the Slope Field screen's startup equation (startup-only, read by `SlopeFieldScreen`). `?predictFirst=false` seeds the Preferences → Simulation checkbox `predictFirstProperty`; `EulerScreenView` ORs it into the prediction's `revealedProperty`, so turning it off opens the gate and hides the predict prompt. Details in [`doc/implementation-notes.md`](doc/implementation-notes.md).

## Compliance carve-outs

None. This sim follows the template, the compliance audit and the skill probes without approved deviations.

## Testing

Unit suites in `tests/` cover `EquationLibrary`, `odeSolvers`, all three screen models, `ScreenView` construction (`tests/screenViews.test.ts`), `Prediction` (`tests/prediction.test.ts`) and disposal (`tests/memory-leak.test.ts`); browser keyboard/PDOM checks live in `tests/browser/keyboard.spec.ts`. Details in [`doc/implementation-notes.md`](doc/implementation-notes.md).

## Accessibility

Follow [Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md). `LessonView.finish` sets `pdomOrder` to plot → controls → notes → Reset All. Each screen supplies live `currentDetailsContent`, keyboard-help content for every handle, and accessible context responses on Keep / Clear / Step / Halve \(h\) and the harvesting extinction warning.
