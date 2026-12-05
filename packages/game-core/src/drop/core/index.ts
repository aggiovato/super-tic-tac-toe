// Public API of the Disc Drop engine. Other layers import it as `@drop/core`.
export type { Mark, Player } from '@tictac';
export {
  applyMove,
  cellAt,
  initialState,
  landingRow,
  legalMoves,
  sameMove,
  trainThrough,
} from './engine';
export * from './models';
export { replay } from './replay';
