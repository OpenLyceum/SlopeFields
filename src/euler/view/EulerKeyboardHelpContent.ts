/**
 * EulerKeyboardHelpContent.ts
 *
 * Keyboard-help dialog for Euler's Method: move the start point and xEnd
 * handle, combo-box section, plus basic actions.
 */

import {
  BasicActionsKeyboardHelpSection,
  ComboBoxKeyboardHelpSection,
  MoveDraggableItemsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";
import { StringManager } from "../../i18n/StringManager.js";

export class EulerKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    const a11y = StringManager.getInstance().getEulerA11yStrings();
    super(
      [
        new MoveDraggableItemsKeyboardHelpSection({
          headingStringProperty: a11y.keyboardHelp.moveStartPointStringProperty,
        }),
        new MoveDraggableItemsKeyboardHelpSection({
          headingStringProperty: a11y.keyboardHelp.moveXEndStringProperty,
        }),
        new ComboBoxKeyboardHelpSection(),
      ],
      [new BasicActionsKeyboardHelpSection()],
    );
  }
}
