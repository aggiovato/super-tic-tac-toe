import type { ComputerLevel, GameId } from '@catalog';
import type { RejectionReason } from '@super3t/core';
import type { SectionMessages } from './section-messages.model';

export type Lang = 'es' | 'en';

/**
 * Every user-facing string. Both languages implement the whole interface. Board and cell numbers
 * arrive as shown to players (1–9); `who` is a player's name or symbol.
 */
export interface Messages extends SectionMessages {
  readonly langName: string;
  /** Words for the flap row: `free` and `wins` take 5 tiles, `draw` the whole row of 7. */
  readonly flap: { readonly free: string; readonly wins: string; readonly draw: string };
  readonly departureLabel: string;
  readonly opening: string;
  readonly forced: (mover: string, cell: number, next: string) => string;
  readonly freeChoice: (mover: string, cell: number, next: string) => string;
  readonly preview: (next: string, board: number | null) => string;
  readonly rejected: (reason: RejectionReason, board: number | null) => string;
  readonly won: (winner: string) => string;
  readonly drawn: string;
  readonly status: {
    readonly forced: (next: string, board: number) => string;
    readonly free: (next: string) => string;
    readonly won: (winner: string) => string;
    readonly drawn: string;
  };
  readonly boardLabel: string;
  readonly board: (board: number) => string;
  readonly openBoard: (board: number) => string;
  readonly cell: (board: number, cell: number, mark: string | null) => string;
  readonly closedWon: (board: number, winner: string) => string;
  readonly closedDrawn: (board: number) => string;
  readonly showAll: string;
  readonly defaultName: (index: number) => string;
  /** How the computer player is named in sentences and the score. */
  readonly opponent: string;
  /** The computer opponent's name at each level: trains, slowest to fastest. */
  readonly opponents: {
    readonly beginner: string;
    readonly intermediate: string;
    readonly advanced: string;
  };
  /** On the computer's face card: how it plays at each level, and the record against it. */
  readonly opponentNotes: Readonly<Record<ComputerLevel, string>>;
  readonly recordAgainst: (won: number, drawn: number, lost: number) => string;
  readonly draws: string;
  readonly score: string;
  /**
   * The tag under the score of the player to move (flap capitals): this device's player, the
   * other side (the computer or the rival online), or either of two people on one device.
   */
  readonly turnTag: { readonly yours: string; readonly theirs: string; readonly plays: string };
  readonly rematch: string;
  readonly undo: string;
  /** Saving the game on this device. */
  readonly save: {
    readonly quota: string;
    readonly failed: string;
    readonly unavailable: string;
    readonly conflict: string;
    readonly retry: string;
    readonly reload: string;
  };
  /** A new version of the installed app, downloaded and ready. */
  readonly update: {
    readonly available: string;
    readonly apply: string;
    /** The game could not be saved: updating now would lose its last moves. */
    readonly unsaved: string;
    readonly applyAnyway: string;
    /** While the game's last save finishes before the reload. */
    readonly applying: string;
  };
  /** Each game's name, in the game library. */
  readonly games: Readonly<Record<GameId, string>>;
  /** The player cards around every game. */
  readonly players: {
    /** The series wins beside a game's own figure (Dots and Boxes' boxes). */
    readonly won: string;
  };
  /** The library of games: the aside on wide screens, the games dialog elsewhere. */
  /** Focus mode: the game alone, the rest of the page put away. */
  readonly focus: { readonly enter: string; readonly exit: string; readonly unread: string };
}
