/**
 * odeSolvers.ts
 *
 * Pure numerical ODE solvers for first-order equations y′ = f(x, y).
 * Used by the Slope Field, Euler, and Growth Models screens.
 */

/** Right-hand side of y′ = f(x, y). */
export type Slope = (x: number, y: number) => number;

/** Supported one-step integration methods. */
export type Method = "euler" | "heun" | "rk4";

/** Axis-aligned viewing window in the (x, y) plane. */
export type Bounds = {
  readonly xMin: number;
  readonly xMax: number;
  readonly yMin: number;
  readonly yMax: number;
};

const MAX_STEPS = 20_000;
const Y_ABS_CAP = 1e6;

/** Near a singular line, a step may change the distance to that line by at most this factor. */
const SINGULAR_DISTANCE_FACTOR = 1.25;

/** Step halvings tried before a singular line counts as reached. */
const MAX_STEP_HALVINGS = 30;

/**
 * Forward Euler: y_{n+1} = y_n + h f(x_n, y_n).
 *
 * @internal
 */
export function eulerStep(f: Slope, x: number, y: number, h: number): number {
  return y + h * f(x, y);
}

/**
 * Heun / improved Euler (predictor-corrector):
 *   ŷ = y + h f(x, y)
 *   y_{n+1} = y + (h/2) [f(x, y) + f(x+h, ŷ)]
 *
 * @internal
 */
export function heunStep(f: Slope, x: number, y: number, h: number): number {
  const k1 = f(x, y);
  const yPred = y + h * k1;
  const k2 = f(x + h, yPred);
  return y + (h / 2) * (k1 + k2);
}

/**
 * Classical fourth-order Runge–Kutta.
 *
 * @internal
 */
export function rk4Step(f: Slope, x: number, y: number, h: number): number {
  const k1 = f(x, y);
  const k2 = f(x + h / 2, y + (h / 2) * k1);
  const k3 = f(x + h / 2, y + (h / 2) * k2);
  const k4 = f(x + h, y + h * k3);
  return y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
}

/** Dispatch to the named one-step method. */
export function step(method: Method, f: Slope, x: number, y: number, h: number): number {
  switch (method) {
    case "euler":
      return eulerStep(f, x, y, h);
    case "heun":
      return heunStep(f, x, y, h);
    case "rk4":
      return rk4Step(f, x, y, h);
  }
}

/**
 * True when a candidate y should stop the trace: non-finite, past the absolute
 * cap, or outside the viewing window expanded by 50% of its height on each side.
 */
function isOutOfRange(y: number, bounds: Bounds | undefined): boolean {
  if (!Number.isFinite(y) || Math.abs(y) > Y_ABS_CAP) {
    return true;
  }
  if (bounds === undefined) {
    return false;
  }
  const height = bounds.yMax - bounds.yMin;
  const yLo = bounds.yMin - 0.5 * height;
  const yHi = bounds.yMax + 0.5 * height;
  return y < yLo || y > yHi;
}

/**
 * One step that keeps to its own side of the line y = singularY, where f is undefined.
 *
 * The step is halved until every slope evaluation and the result lie on the same side as y, at
 * a distance from the line within SINGULAR_DISTANCE_FACTOR of the current one. Steps therefore
 * shrink as the solution nears the line. Returns null once the line is reached.
 */
function stepBesideSingularLine(
  method: Method,
  f: Slope,
  x: number,
  y: number,
  h: number,
  singularY: number,
): { readonly h: number; readonly y: number } | null {
  const distance = y - singularY;
  if (distance === 0) {
    return null;
  }
  let staysClear = true;
  const check = (candidate: number): void => {
    const ratio = (candidate - singularY) / distance;
    if (!(ratio >= 1 / SINGULAR_DISTANCE_FACTOR && ratio <= SINGULAR_DISTANCE_FACTOR)) {
      staysClear = false;
    }
  };
  const checkedSlope: Slope = (xStage, yStage) => {
    check(yStage);
    return f(xStage, yStage);
  };
  let stepH = h;
  for (let i = 0; i <= MAX_STEP_HALVINGS; i++) {
    staysClear = true;
    const yNext = step(method, checkedSlope, x, y, stepH);
    check(yNext);
    if (staysClear) {
      return { h: stepH, y: yNext };
    }
    stepH /= 2;
  }
  return null;
}

/**
 * Integrate y′ = f from (x0, y0) toward xEnd with fixed |h|.
 *
 * `h` must be positive; the step is signed internally toward xEnd. The final
 * step is shortened so the last abscissa is exactly xEnd. Returns points
 * starting with [x0, y0]. Stops (without adding the bad point) when y becomes
 * non-finite, |y| > 1e6, or y leaves the optional bounds expanded by 50% of
 * their height on each side. Caps at 20 000 steps.
 *
 * When f is undefined on a line y = `singularY`, no solution crosses it: steps shorten on the
 * approach and the trace ends there.
 *
 * @internal
 */
export function integrate(
  f: Slope,
  x0: number,
  y0: number,
  xEnd: number,
  h: number,
  method: Method,
  bounds?: Bounds,
  singularY?: number,
): Array<readonly [number, number]> {
  const points: Array<readonly [number, number]> = [[x0, y0]];
  if (x0 === xEnd || h <= 0) {
    return points;
  }

  const direction = Math.sign(xEnd - x0);
  let x = x0;
  let y = y0;

  for (let i = 0; i < MAX_STEPS; i++) {
    const remaining = xEnd - x;
    if (remaining === 0) {
      break;
    }
    let stepH = direction * h;
    if (Math.abs(stepH) >= Math.abs(remaining)) {
      stepH = remaining;
    }

    let yNext: number;
    if (singularY === undefined) {
      yNext = step(method, f, x, y, stepH);
    } else {
      const result = stepBesideSingularLine(method, f, x, y, stepH, singularY);
      if (result === null) {
        break;
      }
      stepH = result.h;
      yNext = result.y;
    }
    const xNext = x + stepH;

    if (!Number.isFinite(xNext) || isOutOfRange(yNext, bounds)) {
      break;
    }

    x = xNext;
    y = yNext;
    points.push([x, y]);

    if (x === xEnd) {
      break;
    }
  }

  return points;
}

/**
 * Trace the solution curve through (x0, y0) across the full x-span of `bounds`
 * using RK4: integrate backward to xMin and forward to xMax, then join in
 * increasing-x order with (x0, y0) appearing once. See `integrate` for `singularY`.
 */
export function traceSolution(
  f: Slope,
  x0: number,
  y0: number,
  bounds: Bounds,
  h: number,
  singularY?: number,
): Array<readonly [number, number]> {
  const forward = integrate(f, x0, y0, bounds.xMax, h, "rk4", bounds, singularY);
  const backward = integrate(f, x0, y0, bounds.xMin, h, "rk4", bounds, singularY);
  // backward is [ (x0,y0), …toward xMin ]; drop the shared seed and reverse.
  return [...backward.slice(1).reverse(), ...forward];
}
