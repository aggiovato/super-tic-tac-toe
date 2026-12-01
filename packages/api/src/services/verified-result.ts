import { gameById } from '@catalog';
import type { FinishedGame, GameResultRow } from '../models';

/**
 * A room's finished game as the row the accounts keep: verified (`online`), its origin the room
 * and the game's number (so a retried write is a no-op), side 1 a guest when no account held it.
 */
export function verifiedResultOf(
  roomId: string,
  finished: FinishedGame,
  newId: () => string = () => crypto.randomUUID(),
): GameResultRow {
  return {
    id: newId(),
    gameId: finished.gameId,
    variant: gameById(finished.gameId).variantOf(finished.variant),
    source: 'online',
    origin: `${roomId}#${finished.game}`,
    users: finished.users,
    seat1: finished.users[1] ? null : 'guest',
    winner: finished.winner,
    moves: finished.moves,
    finishedAt: finished.finishedAt,
  };
}
