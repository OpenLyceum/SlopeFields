/**
 * SlopeFieldKeyboardHelpContent.ts
 *
 * Keyboard-help dialog for the Slope Field screen: move the initial point,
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

export class SlopeFieldKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    const a11y = StringManager.getInstance().getSlopeFieldA11yStrings();
    super(
      [
        new MoveDraggableItemsKeyboardHelpSection({
          headingStringProperty: a11y.keyboardHelp.moveInitialPointStringProperty,
        }),
        new SliderControlsKeyboardHelpSection(),
        new ComboBoxKeyboardHelpSection(),
      ],
      [new BasicActionsKeyboardHelpSection()],
    );
  }
}
