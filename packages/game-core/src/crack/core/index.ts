// Public API of the Code Crack engine. Other layers import it as `@crack/core`.
export type { Player } from '@tictac';
export {
  allCodes,
  clueOf,
  computerLimitOf,
  computerVariantOf,
  cracks,
  isCode,
  lengthOf,
  lengthOfVariant,
  limitOf,
  limitOfVariant,
  randomCode,
  sameClue,
  VARIANTS,
  variantOf,
} from './code';
export {
  applyMove,
  guessed,
  guessesLeft,
  initialState,
  legalMoves,
  other,
  sameMove,
  startOf,
  statusOf,
} from './engine';
export * from './models';
export { redactMoves, replay, replayView, viewOf } from './view';
