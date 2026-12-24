# Model — Slope Fields

Educator-facing description of what this simulation models. Architecture and design choices are in
[implementation-notes.md](./implementation-notes.md).

## Overview

Slope Fields is a Calculus II simulation of first-order ordinary differential equations
\(y' = f(x, y)\).

- **Slope Field** — sketch the direction field, move the initial condition, pin several
  numerical solutions, and overlay the exact curve, equilibria, and an isocline \(f = c\).
- **Euler's Method** — step or play Euler from \((x_0, y_0)\) to \(x_\mathrm{end}\), compare
  with Heun and RK4, and read global error against the closed form.
- **Growth Models** — autonomous population / cooling ODEs with equilibria, a phase line,
  and closed-form or numerical solutions (harvesting has no elementary closed form).

## Quantities and units

| Quantity | Symbol | Units | Range / defaults |
|---|---|---|---|
| Independent variable | \(x\) or \(t\) | dimensionless (or time) | per-equation window; Growth Models \(t_{\max}\) from 0.5 up to 10–20 |
| Dependent variable | \(y\) | dimensionless | per-equation window; Growth Models \(y_0 \in [0, 10]\) (exp), \([0, 100]\) (cooling), \([0, 25]\) (logistic / harvesting) |
| Field density / segment scale | — | — | Slope Field: density \(9\text{–}31\) (default 21), scale \(0.3\text{–}1.0\) (default 0.7) |
| Isocline slope | \(c\) | same as \(y'\) | \([-3, 3]\) (default 0) |
| Step size | \(h\) | same as \(x\) | \([0.05, 1]\), presets \(\{0.8, 0.4, 0.2, 0.1, 0.05\}\) (default 0.2) |
| Growth / cooling rate | \(r\) | 1/time | \([-1, 1]\) (exp, default 0.3); \([0.05, 1]\) (cooling, default 0.3); \([0.1, 2]\) (logistic / harvesting, default 0.8) |
| Carrying capacity | \(K\) | same as \(y\) | \([2, 20]\) (default 10) |
| Ambient temperature | \(T_a\) | same as \(y\) | \([0, 40]\) (default 20) |
| Harvest rate | \(H\) | same as \(y'\) | \([0, 5]\) (default 1) |

## Governing equations

### Equation library (`src/common/model/EquationLibrary.ts`)

Used by Slope Field (all entries) and Euler (entries with a closed form).

| id | Equation | Exact solution through \((x_0, y_0)\) | Equilibria | Window |
|---|---|---|---|---|
| `x` | \(y' = x\) | \(y = y_0 + (x^2 - x_0^2)/2\) | — | \([-4,4]\times[-4,4]\) |
| `y` | \(y' = y\) | \(y = y_0 e^{x-x_0}\) | \(0\) | \([-3,3]\times[-4,4]\) |
| `xMinusY` | \(y' = x - y\) | \(y = x - 1 + (y_0 - x_0 + 1)e^{-(x-x_0)}\) | — | \([-4,4]\times[-4,4]\) |
| `xy` | \(y' = xy\) | \(y = y_0 e^{(x^2-x_0^2)/2}\) | \(0\) | \([-3,3]\times[-4,4]\) |
| `logistic` | \(y' = y(1-y)\) | \(y = 1\big/\bigl(1 + \frac{1-y_0}{y_0}e^{-(x-x_0)}\bigr)\) (or \(0\)/\(1\) if \(y_0\in\{0,1\}\)) | \(0,1\) | \([-4,4]\times[-1,2]\) |
| `sinX` | \(y' = \sin x\) | \(y = y_0 + \cos x_0 - \cos x\) | — | \([-2\pi,2\pi]\times[-4,4]\) |
| `riccati` | \(y' = x^2 - y^2\) | (none) | — | \([-3,3]\times[-3,3]\) |
| `circle` | \(y' = -x/y\) | \(y = \mathrm{sign}(y_0)\sqrt{x_0^2+y_0^2-x^2}\) | — | \([-4,4]\times[-4,4]\) |

Isoclines \(f(x,y)=c\) are extracted with a marching-squares pass on a regular grid
(linear edge interpolation; segments joined greedily into polylines). Cells touching a line where
\(f\) is undefined are skipped, and \(y' = \sin x\) uses its exact vertical isoclines, because
\(\sin x - c\) does not change sign at \(c = \pm 1\).

### ODE solvers (`src/common/model/odeSolvers.ts`)

One-step methods for \(y' = f(x,y)\):

- **Euler:** \(y_{n+1} = y_n + h\,f(x_n,y_n)\)
- **Heun (improved Euler):** predictor \(\hat y = y_n + h\,f(x_n,y_n)\), then
  \(y_{n+1} = y_n + \tfrac{h}{2}\bigl(f(x_n,y_n)+f(x_n+h,\hat y)\bigr)\)
- **RK4:** classical fourth-order Runge–Kutta

`integrate` walks from \((x_0,y_0)\) toward \(x_\mathrm{end}\) with positive \(h\) (signed
internally), shortening the last step to land on \(x_\mathrm{end}\). Traces stop when \(y\)
is non-finite, \(|y|>10^6\), or \(y\) leaves the viewing window expanded by 50% of its
height on each side (cap 20 000 steps). For \(y' = -x/y\) the trace also ends at \(y = 0\), where
the slope is undefined: steps shorten on the approach and never cross it. `traceSolution` joins RK4 backward-to-\(x_\min\)
and forward-to-\(x_\max\) in increasing \(x\).

### Growth models (`src/common/model/GrowthModels.ts`)

| id | Equation | Equilibria / notes |
|---|---|---|
| `exponential` | \(y' = r y\) | \(y^*=0\) (unstable if \(r>0\), stable if \(r<0\)); empty list if \(r=0\) |
| `cooling` | \(y' = -r(y - T_a)\) | \(y^*=T_a\) (stable for \(r>0\)) |
| `logistic` | \(y' = r y(1-y/K)\) | \(0\) unstable, \(K\) stable (for \(r>0\)) |
| `harvesting` | \(y' = r y(1-y/K) - H\) | two equilibria when \(H < rK/4\); one semistable at \(K/2\) when \(H = rK/4\); none when \(H > rK/4\) |

Closed forms (from \(t=0\)): exponential \(y_0 e^{rt}\); cooling
\(T_a + (y_0-T_a)e^{-rt}\); logistic \(K\big/\bigl(1+\frac{K-y_0}{y_0}e^{-rt}\bigr)\)
(\(y_0=0\to 0\)). Harvesting has no elementary closed form; `GrowthModelsModel` integrates
it numerically with RK4 (\(h = t_\max / 600\)) and clips the trace at \(y = 0\).
Characteristic times: doubling \(\ln 2/r\) or half-life \(\ln 2/|r|\) for exponential;
half-life of the temperature difference \(\ln 2/r\) for cooling.

## Screens

### Slope Field

Default equation `logistic`, initial point \((0, 0.5)\). Density and segment scale control the
field; Keep pins up to six curves; Clear removes them. Equilibria are classified from the
sign of \(f\) just below / above each constant solution.

Exact-solution overlays stay on the interval containing the initial point. The logistic
curve stops at a pole, and the circle equation requires a nonzero initial height.

### Euler's Method

Equations with a closed form only. Default \(y' = y\), \(h = 0.2\), from \((0,1)\) to
\(x_\mathrm{end}=1\). Preset step sizes \(\{0.8,0.4,0.2,0.1,0.05\}\); Halve \(h\) snaps to the
next smaller preset. Global error is \(|y_N - y_\mathrm{exact}(x_\mathrm{end})|\).

**Predict, then reveal:** before comparing against the analytical solution, Euler's Method asks
whether Euler will finish **above**, **on** or **below** \(y_\mathrm{exact}(x_\mathrm{end})\). The
exact curve, the Exact checkbox, the Heun and RK4 overlays, the exact column of the step table and the global error readouts
stay hidden until the student commits; changing the equation, initial point or \(x_\mathrm{end}\)
asks again, whereas changing step size \(h\) keeps them open so convergence can be observed.
If the exact solution ends or blows up before \(x_\mathrm{end}\), no prediction is asked for.

### Growth Models

Default logistic. Switching models restores that model's parameter defaults; Reset All
returns to logistic. The main plot pads slightly below \(y = 0\) so the initial-value handle
and the \(y=0\) equilibrium label stay clear of the \(t\)-axis ticks.

Harvesting can also lead to extinction at or below the critical harvest rate when the
initial population is below the lower equilibrium. The screen reports the estimated
extinction time when it lies within the plotted time range.

## Simplifications and assumptions

- Planar autonomous / non-autonomous first-order ODEs only (no systems, no higher order).
- Fixed-step integrators; no adaptive step-size control.
- Solution traces are clipped by an expanded viewing window rather than analytic domain analysis.
- Harvesting closed form is omitted; `GrowthModelsModel` integrates it numerically with RK4 and searches past \(t_\max\) (up to \(t = 200\)) when estimating extinction time.

## References

- No external dataset. Direction fields, Euler/Heun/RK4 methods, autonomous phase lines and
  logistic harvesting as in an introductory ODE or Calculus II course, e.g. OpenStax *Calculus
  Volume 2*, Ch. 4 (*Differential Equations*) and Paul Blanchard, Robert L. Devaney & Glen R. Hall,
  *Differential Equations*, Ch. 1.
