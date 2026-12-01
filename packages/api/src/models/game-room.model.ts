import type { GameId } from '@catalog';
import type { ChatMessage, GameRoomResult, GameRoomScore, JoinRefusal, Seat } from '@protocol';

export type { GameRoomResult, GameRoomScore, Seat };

/** A room's setup, fixed when it is created. */
export interface GameRoomSetup {
  readonly gameId: GameId;
  readonly variant: string;
  readonly rulesVersion: number;
}

/** The current game of a room's series. */
export interface GameRow {
  readonly game: number;
  readonly xSeat: Seat;
  readonly result: GameRoomResult | null;
}

/** An accepted move. */
export interface MoveRow {
  readonly revision: number;
  readonly commandId: string;
  readonly seat: Seat;
  readonly move: unknown;
}

/** What joining a room gives back: the guest's seat and token, or why it cannot be taken. */
export type JoinOutcome =
  | { readonly ok: true; readonly seat: Seat; readonly token: string }
  | { readonly ok: false; readonly reason: JoinRefusal };

/**
 * What saying something came to: the message kept (`fresh` when stored now, so everyone gets it),
 * refused past the chat budget, or null in a room that no longer exists.
 */
export type SayOutcome =
  | { readonly message: ChatMessage; readonly fresh: boolean }
  | { readonly refused: 'too-fast' }
  | null;

/** A chat message before the room stores it (the room gives it its order and time). */
export interface NewChatMessage {
  readonly clientId: string;
  readonly seat: Seat;
  readonly text: string;
}

/** Who holds a seat with an account: they joined signed in. A guest holds theirs with none. */
export interface SeatPlayer {
  readonly userId: string;
  readonly alias: string;
}

/** A room's game over, as the verified result its accounts keep: by seat (0, 1), never by symbol. */
export interface FinishedGame {
  readonly gameId: GameId;
  readonly variant: string;
  /** The game's number in the room's series, from 1. */
  readonly game: number;
  /** The account on each seat; null for a guest. */
  readonly users: readonly [string | null, string | null];
  /** The seat that won; null for a draw. */
  readonly winner: Seat | null;
  readonly moves: number;
  readonly finishedAt: number;
}
