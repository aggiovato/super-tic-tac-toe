import type { Player } from '@tictac';
import { applyMove, startOf } from './engine';
import { BREAKER, type GameState, type Move, RULES_VERSION, type ReplayResult } from './models';

/**
 * Replays `moves` from a new game of the length (and guesses) `variant` names, as a whole game (`viewer` null)
 * or as `viewer`'s view. Stops at the first move no game could produce.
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

/**
 * Rebuilds a game of `variant` (its length, '3', '4' or '5'; empty or unknown is the default) from
 * its moves. The same moves, rules version and variant always yield the same state.
 */
export const replay = (moves: readonly Move[], rulesVersion: number, variant: string) =>
  replayFrom(moves, rulesVersion, variant, null);

/**
 * A whole game's moves as `viewer` may see them: the setting with its code for the setter, and for
 * the breaker only as the fact that it happened (with its code once the game is over); every guess
 * with the clue it learnt. This is what the server sends each seat: before the end nothing in it
 * names the code beyond what the clues say. The state must be a whole game (`viewer` null).
 */
export function redactMoves(state: GameState, viewer: Player): Move[] {
  if (state.viewer !== null) throw new Error('redactMoves: a view has nothing more to hide');
  const shown = viewer !== BREAKER || state.phase === 'over';
  let next = 0;
  return state.moves.map((move): Move => {
    if (move.kind === 'set') return shown ? move : { kind: 'set' };
    const made = state.guesses[next++];
    // A whole game works out every clue at once: nothing is pending here.
    if (!made || made.clue === 'pending') throw new Error('redactMoves: a guess without its clue');
    return { kind: 'guess', code: move.code, clue: made.clue };
  });
}

/**
 * Rebuilds `viewer`'s view (a `GameState` with `viewer` set) from the moves they were sent
 * (`redactMoves`), and any guess of their own still on its way: one without a clue is pending.
 */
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
    // Its length and its guesses, which against the computer are not the usual ones.
    `${state.length}/${state.limit}`,
    viewer,
  );
  if (!result.ok) throw new Error(`viewOf: ${result.reason}`);
  return result.state;
}
