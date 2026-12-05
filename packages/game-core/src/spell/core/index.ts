// Public API of the Stop Spell engine. Other layers import it as `@spell/core`.
export type { Player } from '@tictac';
export {
  applyMove,
  guessed,
  initialState,
  legalMoves,
  missesLeft,
  other,
  sameMove,
  startOf,
  statusOf,
} from './engine';
export * from './models';
export { redactMoves, replay, replayView, viewOf } from './view';
export {
  computerVariantOf,
  DEFAULT_LIMIT,
  find,
  isWord,
  letterOf,
  limitOfVariant,
  VARIANTS,
  variantOf,
  wordOf,
} from './word';
