import type { GameId } from './definitions';

/**
 * The games' ids alone, without their rules: for code that loads with the app (the account's
 * device sync) and must not bring every game's engine with it. The same as `GAME_IDS`, which a
 * test keeps in step.
 */
export const GAME_ID_LIST: readonly GameId[] = [
  'super3t',
  'fleet',
  'crack',
  'dots',
  'classic',
  'drop',
  'spell',
];
