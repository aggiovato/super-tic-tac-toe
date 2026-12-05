import type { Mark, Player } from '@tictac';

/** Version of the Disc Drop rules. Saved games record it so they can be replayed later. */
export const RULES_VERSION = 1;
export type RulesVersion = typeof RULES_VERSION;

/** The yard: seven tracks (columns) of six places (rows). */
export const COLUMNS = 7;
export const ROWS = 6;
/** How many coaches in a line make a train (the win). */
export const TRAIN = 4;

/**
 * A move lets a coach roll down `column` (0–6, left to right) to the lowest free place. Cells are
 * numbered row by row from the top-left: cell = row × 7 + column, row 0 on top.
 */
export interface Move {
  readonly column: number;
}

/**
 * How a game stands. A won game names the train: its cells in order along the line, four or more
 * when one coach joined two runs.
 */
export type GameStatus =
  | { readonly kind: 'in-progress' }
  | { readonly kind: 'won'; readonly winner: Player; readonly line: readonly number[] }
  | { readonly kind: 'drawn' };

export interface GameState {
  readonly rulesVersion: RulesVersion;
  /** The 42 places, row by row from the top-left. */
  readonly cells: readonly Mark[];
  /** Player who moves next. After the game ends it is the player who would have moved. */
  readonly turn: Player;
  readonly status: GameStatus;
  /** Accepted moves in order. Replaying them rebuilds this exact state. */
  readonly moves: readonly Move[];
  /** Number of accepted moves; used to detect stale commands and replies. */
  readonly revision: number;
}

export type RejectionReason = 'game-over' | 'invalid-coordinates' | 'column-full';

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
      /** Index of the first rejected move. */
      readonly index: number;
      /** State after the last accepted move. */
      readonly state: GameState;
    };
