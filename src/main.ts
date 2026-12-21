/**
 * main.ts
 *
 * Entry point for the simulation. Initializes SceneryStack, creates the
 * screens, and starts the main event loop.
 *
 * !! CRITICAL IMPORT ORDER !!
 * brand.js MUST be the first import. Each module imports the next, so the import nesting is
 *
 *   main → brand → splash → assert → init
 *
 * and therefore the actual EXECUTION order (deepest import runs first) is the reverse:
 *
 *   init → assert → splash → brand → main
 *
 * SceneryStack requires this exact load order. Never reorder these imports.
 */

// brand.js MUST be first; importing it runs the whole chain (init→assert→splash→brand) before main.
import "./brand.js";

import { onReadyToLaunch, PreferencesModel, Sim } from "scenerystack/sim";
import { Tandem } from "scenerystack/tandem";
import { EulerScreen } from "./euler/EulerScreen.js";
import { GrowthModelsScreen } from "./growth-models/GrowthModelsScreen.js";
import { StringManager } from "./i18n/StringManager.js";
import { SlopeFieldsPreferencesModel } from "./preferences/SlopeFieldsPreferencesModel.js";
import { SlopeFieldsPreferencesNode } from "./preferences/SlopeFieldsPreferencesNode.js";
import SlopeFieldsColors from "./SlopeFieldsColors.js";
import { SlopeFieldScreen } from "./slope-field/SlopeFieldScreen.js";

onReadyToLaunch(() => {
  const stringManager = StringManager.getInstance();

  // Simulation-specific preferences; initial values come from slopeFieldsQueryParameters.
  const simPreferences = new SlopeFieldsPreferencesModel(Tandem.ROOT.createTandem("preferences"));

  const screens = [
    new SlopeFieldScreen({
      name: stringManager.getScreenNames().slopeFieldStringProperty,
      tandem: Tandem.ROOT.createTandem("slopeFieldScreen"),
      backgroundColorProperty: SlopeFieldsColors.backgroundColorProperty,
    }),
    new EulerScreen(simPreferences, {
      name: stringManager.getScreenNames().eulerStringProperty,
      tandem: Tandem.ROOT.createTandem("eulerScreen"),
      backgroundColorProperty: SlopeFieldsColors.backgroundColorProperty,
    }),
    new GrowthModelsScreen({
      name: stringManager.getScreenNames().growthModelsStringProperty,
      tandem: Tandem.ROOT.createTandem("growthModelsScreen"),
      backgroundColorProperty: SlopeFieldsColors.backgroundColorProperty,
    }),
  ];

  const sim = new Sim(stringManager.getTitleStringProperty(), screens, {
    preferencesModel: new PreferencesModel({
      visualOptions: {
        // Adds a "Projector Mode" toggle in Preferences → Visual
        supportsProjectorMode: true,
        // Adds the Preferences → Visual toggle for mouse/touch hover highlights.
        // Keyboard focus highlights are always on. See Baton ACCESSIBILITY.md → Feature flags.
        supportsInteractiveHighlights: true,
      },
      simulationOptions: {
        customPreferences: [
          {
            createContent: (tandem: Tandem) => new SlopeFieldsPreferencesNode(simPreferences, tandem),
          },
        ],
      },
      localizationOptions: {
        // Adds a language picker in Preferences → Language
        supportsDynamicLocale: true,
      },
    }),

    // Optional: fill in credits shown in Help → About
    credits: {
      leadDesign: "",
      softwareDevelopment: "",
      team: "",
      qualityAssurance: "",
    },
  });

  sim.start();
});
