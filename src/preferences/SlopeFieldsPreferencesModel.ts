/**
 * SlopeFieldsPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in slopeFieldsQueryParameters.
 *
 * The sim's one preference is whether Euler's Method gates the exact solution
 * behind a prediction. The `equation` query parameter is startup-only and is
 * read by SlopeFieldModel instead.
 */
import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import SlopeFieldsNamespace from "../SlopeFieldsNamespace.js";
import slopeFieldsQueryParameters from "./slopeFieldsQueryParameters.js";

export class SlopeFieldsPreferencesModel {
  /** Whether Euler's Method hides the exact solution until the student predicts. */
  public readonly predictFirstProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.predictFirstProperty = new BooleanProperty(
      slopeFieldsQueryParameters.predictFirst,
      tandem ? { tandem: tandem.createTandem("predictFirstProperty") } : undefined,
    );
  }

  public reset(): void {
    this.predictFirstProperty.reset();
  }
}

SlopeFieldsNamespace.register("SlopeFieldsPreferencesModel", SlopeFieldsPreferencesModel);
