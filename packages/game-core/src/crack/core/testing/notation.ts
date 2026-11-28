import { lengthOf } from '../code';
import { applyMove, initialState } from '../engine';
import type { GameState, Move } from '../models';

/** Guesses as moves: `'0123 4567'`. */
export const guesses = (notation: string): Move[] =>
  notation
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((code) => ({ kind: 'guess', code }));

/**
 * Sets `code` (its length is the game's) and makes the guesses in order; fails loudly on the first
 * refused move.
 */
export function play(code: string, guessed = '', from?: GameState): GameState {
  const length = lengthOf(String(code.length));
  if (!length) throw new Error(`No game has codes of ${code.length} digits: "${code}"`);
  const moves: Move[] = [{ kind: 'set', code }, ...guesses(guessed)];
  return moves.reduce(
    (state, move, index) => {
      const result = applyMove(state, move);
      if (!result.ok) {
        throw new Error(`Move ${index} (${move.code ?? 'set'}) rejected: ${result.reason}`);
      }
      return result.state;
    },
    from ?? initialState(length),
  );
}
