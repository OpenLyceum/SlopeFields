/**
 * preferences.test.ts
 *
 * Query-parameter defaults, the preferences model, and the startup equation
 * the `equation` query parameter feeds into SlopeFieldModel.
 */

import { describe, expect, it } from "vitest";
import { SlopeFieldsPreferencesModel } from "../src/preferences/SlopeFieldsPreferencesModel.js";
import slopeFieldsQueryParameters from "../src/preferences/slopeFieldsQueryParameters.js";
import { SlopeFieldModel } from "../src/slope-field/model/SlopeFieldModel.js";

describe("slopeFieldsQueryParameters", () => {
  it("defaults to the logistic equation and the prediction gate on", () => {
    expect(slopeFieldsQueryParameters.equation).toBe("logistic");
    expect(slopeFieldsQueryParameters.predictFirst).toBe(true);
  });
});

describe("SlopeFieldsPreferencesModel", () => {
  it("initializes predictFirst from the query parameter and restores it on reset", () => {
    const preferences = new SlopeFieldsPreferencesModel();
    expect(preferences.predictFirstProperty.value).toBe(true);
    preferences.predictFirstProperty.value = false;
    preferences.reset();
    expect(preferences.predictFirstProperty.value).toBe(true);
  });
});

describe("SlopeFieldModel initial equation", () => {
  it("opens on the requested equation and Reset All returns to it", () => {
    const model = new SlopeFieldModel("riccati");
    expect(model.equationIdProperty.value).toBe("riccati");
    model.equationIdProperty.value = "xy";
    model.reset();
    expect(model.equationIdProperty.value).toBe("riccati");
    model.dispose();
  });

  it("rejects an id outside the equation library", () => {
    expect(() => new SlopeFieldModel("notAnEquation")).toThrow();
  });
});
