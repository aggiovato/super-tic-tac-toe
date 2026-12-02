import { GAMES } from '@catalog';

/** How many games the launcher's counter holds; the catalogue has them all. */
export const FEATURED_COUNT = 5;

/**
 * The games laid on the launcher's counter. Today the first of the catalog; the one place to
 * change when they rotate (the newest, the most played), the catalogue keeping every game.
 */
export function featuredGames(): typeof GAMES {
  return GAMES.slice(0, FEATURED_COUNT) as unknown as typeof GAMES;
}
