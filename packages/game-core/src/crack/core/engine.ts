import type { Player } from '@tictac';
import { allCodes, clueOf, cracks, isCode, lengthOfVariant, limitOf, limitOfVariant } from './code';
import {
  BREAKER,
  type Clue,
  type CrackStatus,
  type GameState,
  type Guess,
  type Length,
  type Move,
  type MoveResult,
  RULES_VERSION,
  SETTER,
} from './models';

export const other = (player: Player): Player => (player === 'X' ? 'O' : 'X');

/**
 * No code yet: the setter sets it first. A whole game of `length` digits by default, or the view
 * of `viewer` (see `GameState.viewer`).
 */
export function initialState(
  length: Length,
  viewer: Player | null = null,
  limit: number = limitOf(length),
): GameState {
  return {
    rulesVersion: RULES_VERSION,
    length,
    limit,
    viewer,
    phase: 'setting',
    code: null,
    set: false,
    guesses: [],
    turn: SETTER,
    status: { kind: 'in-progress' },
    moves: [],
    revision: 0,
  };
}

/**
 * A new game of the length `variant` names (empty or unknown is the default length), with the
 * guesses it gives (its own after a slash, against the computer; else the usual).
 */
export const startOf = (variant: string, viewer: Player | null = null): GameState =>
  initialState(lengthOfVariant(variant), viewer, limitOfVariant(variant));

/** Whether two moves are the same: a setting of the same code, or a guess of the same code. */
export function sameMove(a: Move, b: Move): boolean {
  return a.kind === b.kind && (a.code ?? '') === (b.code ?? '');
}

/** Whether the breaker guessed `code` already. */
export const guessed = (state: GameState, code: string): boolean =>
  state.guesses.some((guess) => guess.code === code);

/** Whether the breaker's last guess waits for its clue (only in a view). */
const waiting = (state: GameState): boolean => state.guesses.at(-1)?.clue === 'pending';

/**
 * Every guess the breaker may make while guessing, in increasing order. Setting the code has too
 * many forms to list: the setter sets it with `applyMove`, and `isCode` says whether it is one.
 */
export function legalMoves(state: GameState): Move[] {
  if (state.phase !== 'guessing' || waiting(state)) {
    return [];
  }
  return allCodes(state.length)
    .filter((code) => !guessed(state, code))
    .map((code) => ({ kind: 'guess', code }));
}

/**
 * Plays a move by the player to move. The setting: refused once the game is over, when the code
 * is set already, or when it is no code of the game's length. A guess: refused once over, before
 * the code is set, when it is no code, when guessed before, or (in a view) while the last guess
 * waits for its clue. Cracking the code wins for the breaker; the last guess spent without
 * cracking it wins for the setter.
 *
 * In the breaker's view the setting comes without its code, and a guess takes the clue it came
 * with, or is pending without one.
 */
export function applyMove(state: GameState, move: Move): MoveResult {
  if (state.status.kind !== 'in-progress') {
    return { ok: false, reason: 'game-over', state };
  }
  return move.kind === 'set' ? setCode(state, move.code) : guess(state, move);
}

function setCode(state: GameState, code: string | undefined): MoveResult {
  if (state.phase !== 'setting') {
    return { ok: false, reason: 'already-set', state };
  }
  // Only the breaker's view may take a setting without its code.
  const hidden = code === undefined && state.viewer === BREAKER;
  if (!hidden && !isCode(code, state.length)) {
    return { ok: false, reason: 'invalid-code', state };
  }
  return {
    ok: true,
    state: {
      ...state,
      code: code ?? null,
      set: true,
      phase: 'guessing',
      turn: BREAKER,
      moves: [...state.moves, code === undefined ? { kind: 'set' } : { kind: 'set', code }],
      revision: state.revision + 1,
    },
  };
}

function guess(state: GameState, move: Move & { kind: 'guess' }): MoveResult {
  if (state.phase !== 'guessing') {
    return { ok: false, reason: 'setting', state };
  }
  if (waiting(state)) {
    return { ok: false, reason: 'pending', state };
  }
  if (!isCode(move.code, state.length)) {
    return { ok: false, reason: 'invalid-code', state };
  }
  if (guessed(state, move.code)) {
    return { ok: false, reason: 'already-guessed', state };
  }
  const made: Guess = { code: move.code, clue: clueFor(state, move) };
  const guesses = [...state.guesses, made];
  const status = statusOf(guesses, state.length, state.limit);
  // The whole game stores bare guesses (the code says what they learn); a view keeps the clue it
  // was given, since it could not work it out again.
  const stored: Move =
    state.viewer === null || made.clue === 'pending'
      ? { kind: 'guess', code: move.code }
      : { kind: 'guess', code: move.code, clue: made.clue };
  return {
    ok: true,
    guess: made,
    state: {
      ...state,
      guesses,
      status,
      phase: status.kind === 'won' ? 'over' : 'guessing',
      moves: [...state.moves, stored],
      revision: state.revision + 1,
    },
  };
}

/**
 * What a guess learns: worked out against the code when it is known, as the whole game and the
 * setter's view always know it; in the breaker's view, the clue it came with, or pending.
 */
function clueFor(state: GameState, move: Move & { kind: 'guess' }): Clue | 'pending' {
  if (state.code !== null && (state.viewer === null || move.clue === undefined)) {
    return clueOf(state.code, move.code);
  }
  if (!move.clue) return 'pending';
  return { seats: move.clue.seats, coaches: move.clue.coaches };
}

/**
 * Won by the breaker once a guess cracks the code, by the setter once `limit` guesses failed to;
 * in progress otherwise (a pending guess decides nothing yet).
 */
export function statusOf(guesses: readonly Guess[], length: number, limit: number): CrackStatus {
  const last = guesses.at(-1);
  if (last && last.clue !== 'pending' && cracks(last.clue, length)) {
    return { kind: 'won', winner: BREAKER };
  }
  const answered = guesses.filter((guess) => guess.clue !== 'pending').length;
  return answered >= limit && last?.clue !== 'pending'
    ? { kind: 'won', winner: SETTER }
    : { kind: 'in-progress' };
}

/** Guesses the breaker has left. */
export const guessesLeft = (state: GameState): number =>
  Math.max(0, state.limit - state.guesses.length);
