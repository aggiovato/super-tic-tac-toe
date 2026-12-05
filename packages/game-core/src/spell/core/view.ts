import type { Player } from '@tictac';
import { applyMove, startOf } from './engine';
import { type GameState, type Move, RULES_VERSION, type ReplayResult, SPELLER } from './models';

/**
 * Replays `moves` from a new game with the misses `variant` allows, as a whole game (`viewer`
 * null) or as `viewer`'s view. Stops at the first move no game could produce.
 */
export function replayFrom(
  moves: readonly Move[],
  rulesVersion: number,
  variant: string,
  viewer: Player | null,
): ReplayResult {
  if (rulesVersion !== RULES_VERSION) {
    return { ok: false, reason: 'unsupported-rules-version' };
  }
  let state = startOf(variant, viewer);
  for (const [index, move] of moves.entries()) {
    const result = applyMove(state, move);
    if (!result.ok) {
      return { ok: false, reason: result.reason, index, state };
    }
    state = result.state;
  }
  return { ok: true, state };
}

/** Rebuilds a game from its moves; the same moves and variant always yield the same state. */
export const replay = (moves: readonly Move[], rulesVersion: number, variant: string) =>
  replayFrom(moves, rulesVersion, variant, null);

/**
 * A whole game's moves as `viewer` may see them: the setting with its word for the setter, and
 * for the speller only its length (the word once the game is over); every guess with what it
 * found. This is what the server sends each seat: before the end nothing in it names a letter not
 * found yet. The state must be a whole game (`viewer` null).
 */
export function redactMoves(state: GameState, viewer: Player): Move[] {
  if (state.viewer !== null) throw new Error('redactMoves: a view has nothing more to hide');
  const shown = viewer !== SPELLER || state.phase === 'over';
  let next = 0;
  return state.moves.map((move): Move => {
    if (move.kind === 'set') return shown ? move : { kind: 'set', length: state.length };
    const made = state.guesses[next++];
    if (!made || made.found === 'pending') throw new Error('redactMoves: a guess without answer');
    return { kind: 'guess', letter: move.letter, found: made.found };
  });
}

/** Rebuilds `viewer`'s view from the moves they were sent, and a guess of theirs on its way. */
export const replayView = (
  moves: readonly Move[],
  rulesVersion: number,
  variant: string,
  viewer: Player,
): ReplayResult => replayFrom(moves, rulesVersion, variant, viewer);

/** What `viewer` knows of a whole game: the view rebuilt from the moves they may see. */
export function viewOf(state: GameState, viewer: Player): GameState {
  const result = replayView(
    redactMoves(state, viewer),
    state.rulesVersion,
    String(state.limit),
    viewer,
  );
  if (!result.ok) throw new Error(`viewOf: ${result.reason}`);
  return result.state;
}
