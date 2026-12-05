import type { Player } from '@tictac';
import {
  ALPHABET,
  type GameState,
  MAX_WORD,
  MIN_WORD,
  type Guess,
  type Move,
  type MoveResult,
  RULES_VERSION,
  SETTER,
  SPELLER,
  type SpellStatus,
} from './models';
import { find, isWord, letterOf, limitOfVariant, wordOf } from './word';

export const other = (player: Player): Player => (player === 'X' ? 'O' : 'X');

/** No word yet: the setter sets it first. A whole game, or the view of `viewer`. */
export function initialState(limit: number, viewer: Player | null = null): GameState {
  return {
    rulesVersion: RULES_VERSION,
    limit,
    viewer,
    phase: 'setting',
    word: null,
    length: 0,
    shown: [],
    guesses: [],
    misses: 0,
    turn: SETTER,
    status: { kind: 'in-progress' },
    moves: [],
    revision: 0,
  };
}

/** A new game with the misses `variant` allows. */
export const startOf = (variant: string, viewer: Player | null = null): GameState =>
  initialState(limitOfVariant(variant), viewer);

/** Whether two moves are the same: a setting, or a guess of the same letter. */
export const sameMove = (a: Move, b: Move): boolean =>
  a.kind === b.kind && (a.kind === 'set' || (b.kind === 'guess' && a.letter === b.letter));

/** Whether the speller guessed `letter` already. */
export const guessed = (state: GameState, letter: string): boolean =>
  state.guesses.some((guess) => guess.letter === letter);

/** Whether the speller's last guess waits for its answer (only in a view). */
const waiting = (state: GameState): boolean => state.guesses.at(-1)?.found === 'pending';

/** Every letter the speller may still guess while guessing. The word is set with `applyMove`. */
export function legalMoves(state: GameState): Move[] {
  if (state.phase !== 'guessing' || waiting(state)) {
    return [];
  }
  return ALPHABET.filter((letter) => !guessed(state, letter)).map((letter) => ({
    kind: 'guess',
    letter,
  }));
}

/**
 * Plays a move by the player to move. The setting: refused once over, when the word is set, or
 * when it is no word. A guess: refused once over, before the word is set, while (in a view) the
 * last waits for its answer, when it is no letter, or a letter guessed before. Showing the last
 * hidden letter wins for the speller; the miss that spends the last one wins for the setter.
 */
export function applyMove(state: GameState, move: Move): MoveResult {
  if (state.status.kind !== 'in-progress') {
    return { ok: false, reason: 'game-over', state };
  }
  return move.kind === 'set' ? setWord(state, move) : guess(state, move);
}

function setWord(state: GameState, move: Move & { kind: 'set' }): MoveResult {
  if (state.phase !== 'setting') {
    return { ok: false, reason: 'already-set', state };
  }
  // Only the speller's view takes a setting without its word: its length alone, a word's length.
  const length = move.length ?? 0;
  const hidden =
    move.word === undefined &&
    state.viewer === SPELLER &&
    Number.isInteger(length) &&
    length >= MIN_WORD &&
    length <= MAX_WORD;
  if (!hidden && !isWord(move.word)) {
    return { ok: false, reason: 'invalid-word', state };
  }
  const word = move.word === undefined ? null : wordOf(move.word);
  const places = word === null ? length : [...word].length;
  return {
    ok: true,
    state: {
      ...state,
      word,
      length: places,
      shown: Array.from({ length: places }, () => null),
      phase: 'guessing',
      turn: SPELLER,
      moves: [
        ...state.moves,
        word === null ? { kind: 'set', length: places } : { kind: 'set', word },
      ],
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
  const letter = typeof move.letter === 'string' ? letterOf(move.letter) : null;
  if (letter === null || [...move.letter].length !== 1) {
    return { ok: false, reason: 'invalid-letter', state };
  }
  if (guessed(state, letter)) {
    return { ok: false, reason: 'already-guessed', state };
  }
  const made: Guess = { letter, found: foundFor(state, letter, move) };
  const guesses = [...state.guesses, made];
  const found = made.found;
  const shown =
    found === 'pending'
      ? state.shown
      : state.shown.map((char, at) => found.find(([place]) => place === at)?.[1] ?? char);
  const misses = state.misses + (found !== 'pending' && found.length === 0 ? 1 : 0);
  const status = statusOf(shown, misses, state.limit);
  // The whole game stores bare guesses (the word says what they find); a view keeps what it was
  // told, since it could not work it out again.
  const stored: Move =
    state.viewer === null || made.found === 'pending'
      ? { kind: 'guess', letter }
      : { kind: 'guess', letter, found: made.found };
  const over = status.kind === 'won';
  return {
    ok: true,
    state: {
      ...state,
      guesses,
      shown: over && state.word !== null ? [...state.word] : shown,
      misses,
      status,
      phase: over ? 'over' : 'guessing',
      moves: [...state.moves, stored],
      revision: state.revision + 1,
    },
  };
}

/**
 * What a guess finds: worked out on the word when it is known (the whole game, the setter's
 * view); in the speller's view, what the guess came with, or pending.
 */
function foundFor(
  state: GameState,
  letter: string,
  move: Move & { kind: 'guess' },
): Guess['found'] {
  if (state.word !== null && (state.viewer === null || move.found === undefined)) {
    return find(state.word, letter);
  }
  if (!move.found) return 'pending';
  return move.found
    .filter(([at]) => Number.isInteger(at) && at >= 0 && at < state.length)
    .map(([at, char]): [number, string] => [at, char]);
}

/** Won by the speller once every place is shown, by the setter once the misses run out. */
export function statusOf(
  shown: readonly (string | null)[],
  misses: number,
  limit: number,
): SpellStatus {
  if (shown.length > 0 && shown.every((char) => char !== null)) {
    return { kind: 'won', winner: SPELLER };
  }
  return misses >= limit ? { kind: 'won', winner: SETTER } : { kind: 'in-progress' };
}

/** Misses the speller has left: the departure clock's minutes. */
export const missesLeft = (state: GameState): number => Math.max(0, state.limit - state.misses);
