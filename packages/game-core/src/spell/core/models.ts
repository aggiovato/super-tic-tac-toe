import type { Player } from '@tictac';

/** Version of the Stop Spell rules. Saved games record it so they can be replayed later. */
export const RULES_VERSION = 1;
export type RulesVersion = typeof RULES_VERSION;

/**
 * The player who sets the word (the train's destination). O sets it first, so X, who opens every
 * other game, is the one who spells it out; the symbols swap on each rematch, and so do the roles.
 */
export const SETTER: Player = 'O';
/** The player who guesses the word, letter by letter. */
export const SPELLER: Player = 'X';

/** The letters a word is made of and a guess may name: A–Z and Ñ (accents fold to their letter). */
export const ALPHABET: readonly string[] = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];

/** The shortest and longest word a game takes. */
export const MIN_WORD = 3;
export const MAX_WORD = 14;

/**
 * A move: the setter sets the word (once, first), or the speller guesses a letter.
 *
 * In the speller's view (see `GameState.viewer`) the setting comes with the word's `length` only
 * until the game is over, and a guess with what it found (`found`: each place it is at and the
 * letter there as written, accent and all); a guess of their own without it is pending. The whole
 * game ignores those extra fields and stores bare moves.
 */
export type Move =
  | { readonly kind: 'set'; readonly word?: string; readonly length?: number }
  | {
      readonly kind: 'guess';
      readonly letter: string;
      readonly found?: readonly (readonly [at: number, char: string])[];
    };

/** A letter guessed and where it was found (none: a miss); in a view, maybe still `pending`. */
export interface Guess {
  readonly letter: string;
  readonly found: readonly (readonly [at: number, char: string])[] | 'pending';
}

/** Setting the word, spelling it out, or over. */
export type Phase = 'setting' | 'guessing' | 'over';

/** The speller wins by showing every letter before the misses run out; the setter wins then. */
export type SpellStatus =
  { readonly kind: 'in-progress' } | { readonly kind: 'won'; readonly winner: Player };

/**
 * A game, as a whole (`viewer` null: the word known, as a match on one device and the server hold
 * it) or as one player sees it (`viewer` set: the speller's view has no word until the end).
 */
export interface GameState {
  readonly rulesVersion: RulesVersion;
  /** Misses the speller may make; the last one lets the train leave. The game's variant. */
  readonly limit: number;
  /** Null for the whole game; the player whose view this is otherwise. */
  readonly viewer: Player | null;
  readonly phase: Phase;
  /** The word as written (uppercase): null until set, and in the speller's view until the end. */
  readonly word: string | null;
  /** Letters in the word: 0 until it is set (the speller's view knows that much). */
  readonly length: number;
  /** Each place of the word: its letter as written once shown, null while hidden. */
  readonly shown: readonly (string | null)[];
  readonly guesses: readonly Guess[];
  /** Guesses that found nothing. */
  readonly misses: number;
  /** The setter while setting, the speller after; whoever moved last once over. */
  readonly turn: Player;
  readonly status: SpellStatus;
  /** Accepted moves in order. Replaying them rebuilds this exact state. */
  readonly moves: readonly Move[];
  readonly revision: number;
}

export type RejectionReason =
  | 'game-over'
  /* a second setting, or one once the guessing began */
  | 'already-set'
  /* a word too short or too long, or with something not a letter */
  | 'invalid-word'
  /* a guess before the word is set */
  | 'setting'
  /* in a view, a guess while the last one waits for its answer */
  | 'pending'
  /* not one letter of the alphabet */
  | 'invalid-letter'
  | 'already-guessed';

/** A rejection returns the untouched input state, so position, revision and turn are kept. */
export type MoveResult =
  | { readonly ok: true; readonly state: GameState }
  | { readonly ok: false; readonly reason: RejectionReason; readonly state: GameState };

export type ReplayResult =
  | { readonly ok: true; readonly state: GameState }
  | { readonly ok: false; readonly reason: 'unsupported-rules-version' }
  | {
      readonly ok: false;
      readonly reason: RejectionReason;
      readonly index: number;
      readonly state: GameState;
    };
