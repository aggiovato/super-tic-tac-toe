import { GAMES, type GameId } from '@catalog';
import type { StoredSeries } from '@storage';
import type { Trip, TripStatus } from './launcher.model';

/** The game a first trip boards: the catalog's featured one (Super 3T). */
const MAIN_GAME: GameId = GAMES.find(({ featured }) => featured)?.id ?? GAMES[0].id;

/**
 * The next trip from the last game's stored series: resume it, or, with nothing stored, board the
 * main game for the first time.
 */
export function tripOf(gameId: GameId, stored: StoredSeries | null): Trip {
  if (!stored) {
    return { kind: 'first', gameId: MAIN_GAME };
  }
  const { series, game } = stored;
  const status: TripStatus =
    !game || game.revision === 0 ? 'new' : game.result ? 'over' : 'playing';
  const side = game?.seats[1];
  return {
    kind: 'resume',
    gameId,
    computer: side?.kind === 'computer' ? (side.level ?? null) : null,
    wins: series.wins,
    draws: series.draws,
    status,
  };
}
