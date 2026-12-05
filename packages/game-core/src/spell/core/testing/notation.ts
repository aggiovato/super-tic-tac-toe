import { applyMove, startOf } from '../engine';
import type { GameState, Move } from '../models';

/** The moves of a game as text: the word, then the letters guessed (a space between them). */
export function moves(word: string, letters = ''): Move[] {
  return [
    { kind: 'set', word },
    ...letters
      .split(/\s+/)
      .filter(Boolean)
      .map((letter): Move => ({ kind: 'guess', letter })),
  ];
}

/** Sets `word` and guesses `letters` in order, failing on the first refusal. */
export function play(word: string, letters = '', variant = '7'): GameState {
  return moves(word, letters).reduce((state, move) => {
    const result = applyMove(state, move);
    if (!result.ok) throw new Error(`${JSON.stringify(move)} refused: ${result.reason}`);
    return result.state;
  }, startOf(variant));
}
