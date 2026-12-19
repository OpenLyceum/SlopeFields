/**
 * GrowthModelsKeyboardHelpContent.ts
 *
 * Keyboard-help dialog for Growth Models: move the initial-value handle,
 * slider and combo-box sections, plus basic actions.
 */

import {
  BasicActionsKeyboardHelpSection,
  ComboBoxKeyboardHelpSection,
  MoveDraggableItemsKeyboardHelpSection,
  SliderControlsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";

export class GrowthModelsKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    const a11y = StringManager.getInstance().getGrowthModelsA11yStrings();
    super(
      [
        new MoveDraggableItemsKeyboardHelpSection({
          headingStringProperty: a11y.keyboardHelp.moveY0StringProperty,
        }),
        new SliderControlsKeyboardHelpSection(),
        new ComboBoxKeyboardHelpSection(),
      ],
      [new BasicActionsKeyboardHelpSection()],
    );
  }
}
