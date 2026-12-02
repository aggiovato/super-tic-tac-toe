import type { PlayerFaceId } from '../player-face/player-face';

/** One option of a `ChoiceGroup`. */
export interface ChoiceOption<T extends string> {
  readonly value: T;
  readonly label: string;
  /** Language of the label, when it differs from the page. */
  readonly lang?: string;
  /** A level shown as rising bars after the label (the opponent's level). */
  readonly bars?: number;
  /** A face before the label (the computer at the option's level). */
  readonly face?: PlayerFaceId;
  /** With a face, what its card says under the mouse (how the computer plays at the level). */
  readonly note?: string;
}
