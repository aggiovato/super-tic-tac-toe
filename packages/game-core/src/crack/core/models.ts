import type { Player } from '@tictac';

/** Version of the Code Crack rules. Saved games record it so they can be replayed later. */
export const RULES_VERSION = 1;
export type RulesVersion = typeof RULES_VERSION;

/** Digits per code the first version offers; the variant of a game is its length as text. */
export const LENGTHS = [3, 4, 5] as const;
export type Length = (typeof LENGTHS)[number];

/** The length of a game with no variant (and of every game saved without one). */
export const DEFAULT_LENGTH: Length = 4;

/**
 * The player who sets the code. O sets it first, so X, who opens every other game, is the one
 * who guesses; the symbols swap on each rematch, and so do the roles.
 */
export const SETTER: Player = 'O';
/** The player who guesses the code. */
export const BREAKER: Player = 'X';

/**
 * A code: `length` distinct digits as text, a leading zero allowed (`'0193'`). Each digit is a
 * passenger of the code's train, and its place in the code is its seat.
 */
export type Code = string;

/**
 * What a guess learns: `seats`, its digits in the code and in their seat; `coaches`, its digits
 * on the train but in another seat.
 */
export interface Clue {
  readonly seats: number;
  readonly coaches: number;
}

/**
 * A move: the setter sets the code (once, first), or the breaker guesses it.
 *
 * In a player's view (see `GameState.viewer`) the setting may come without its code (the
 * breaker's, hidden until the end) and a guess with the clue the server gave it; a guess of the
 * breaker's own that has no clue yet is pending. The whole game ignores those extra fields and
 * stores bare moves.
 */
export type Move =
  | { readonly kind: 'set'; readonly code?: Code }
  | { readonly kind: 'guess'; readonly code: Code; readonly clue?: Clue };

/** A guess and what it learnt; in the breaker's view, their last one may be `pending`. */
export interface Guess {
  readonly code: Code;
  readonly clue: Clue | 'pending';
}

/** Setting the code, guessing it, or over. */
export type Phase = 'setting' | 'guessing' | 'over';

/**
 * How a game stands: the breaker wins by cracking the code within their guesses; the setter wins
 * when the guesses run out first. There are no draws.
 */
export type CrackStatus =
  { readonly kind: 'in-progress' } | { readonly kind: 'won'; readonly winner: Player };

/**
 * A game, as a whole (`viewer` null: the code known, as a match on one device and the server hold
 * it) or as one player sees it (`viewer` set: the breaker's view has no code until the end).
 */
export interface GameState {
  readonly rulesVersion: RulesVersion;
  /** Digits per code; the game's variant. */
  readonly length: Length;
  /**
   * Guesses the breaker has: twice the length and two more between people; against the computer,
   * by its level (`computerLimitOf`), carried in the variant (`'4/9'`).
   */
  readonly limit: number;
  /** Null for the whole game; the player whose view this is otherwise. */
  readonly viewer: Player | null;
  readonly phase: Phase;
  /** The code: null until set, and in the breaker's view until the game is over. */
  readonly code: Code | null;
  /** Whether the code is set (the breaker's view knows that much). */
  readonly set: boolean;
  /** The breaker's guesses, in order. */
  readonly guesses: readonly Guess[];
  /** The setter while setting, the breaker after; whoever moved last once over. */
  readonly turn: Player;
  readonly status: CrackStatus;
  /** Accepted moves in order. Replaying them rebuilds this exact state. */
  readonly moves: readonly Move[];
  readonly revision: number;
}

export type RejectionReason =
  | 'game-over'
  /* a second setting, or one once the guessing began */
  | 'already-set'
  /* a code of the wrong length, with a non-digit or with a digit twice */
  | 'invalid-code'
  /* a guess before the code is set */
  | 'setting'
  /* in a view, a guess while the last one waits for its clue */
  | 'pending'
  | 'already-guessed';

/** A rejection returns the untouched input state, so position, revision and turn are kept. */
export type MoveResult =
  | { readonly ok: true; readonly state: GameState; readonly guess?: Guess }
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
