/**
 * slopeFieldsQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in SlopeFieldsPreferencesModel (initialize that Property from this query parameter).
 *
 * Usage: append e.g. `?equation=xMinusY&predictFirst=false` to the sim URL.
 */
import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import { EQUATIONS } from "../common/model/EquationLibrary.js";
import { SLOPE_FIELD_EQUATION_DEFAULT } from "../SlopeFieldsConstants.js";
import SlopeFieldsNamespace from "../SlopeFieldsNamespace.js";

const slopeFieldsQueryParameters = QueryStringMachine.getAll({
  /**
   * The equation the Slope Field screen opens on (and returns to on Reset All),
   * by EquationLibrary id: x, y, xMinusY, xy, logistic, sinX, riccati or circle.
   * A teacher can share a link that lands every student on the same field, e.g.
   * `?equation=riccati` for a lesson on solutions that blow up in finite time.
   * Startup-only: the equation combo box still changes it live.
   */
  equation: {
    type: "string",
    defaultValue: SLOPE_FIELD_EQUATION_DEFAULT,
    validValues: EQUATIONS.map((eq) => eq.id),
    public: true,
  },

  /**
   * Whether Euler's Method asks the student to predict where Euler lands
   * (above, on or below the exact solution at x_end) before it reveals the
   * exact curve, the exact table column and the errors. On by default: the
   * commitment is the lesson. Turn it off for a lecture demo or a review
   * session where the comparison should be visible from the start.
   */
  predictFirst: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },
});

SlopeFieldsNamespace.register("slopeFieldsQueryParameters", slopeFieldsQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default slopeFieldsQueryParameters;
