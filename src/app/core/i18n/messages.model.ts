import type { ComputerLevel, GameId } from '@catalog';
import type { RejectionReason as CrackRejection } from '@crack/core';
import type { PlayMode } from '@preferences';
import type { FleetProblem, ShipId, RejectionReason as FleetRejection } from '@fleet/core';
import type { RejectionReason } from '@super3t/core';
import type { AccountMessages } from './account-messages.model';

export type Lang = 'es' | 'en';

/**
 * Every user-facing string. Both languages implement the whole interface. Board and cell numbers
 * arrive as shown to players (1–9); `who` is a player's name or symbol.
 */
export interface Messages {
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
  /** The how-to-play ticket: four rules, each beside a small board drawing, and a closing tip. */
  readonly howToPlay: {
    readonly title: string;
    readonly intro: string;
    /** Winning one small board, and a full board with no line. */
    readonly board: string;
    /** The cell you play sends the opponent to the board in that same position. */
    readonly destination: string;
    /** Where you may play: the board in Apricot, or any open one when sent to a closed board. */
    readonly target: string;
    /** Winning the game: three boards in a line. */
    readonly win: string;
    /** The flap row says whose turn it is and where. */
    readonly guide: string;
    /** A link to the tactical challenges. */
    readonly practise: string;
    readonly play: string;
    readonly skip: string;
  };
  /** The tactical challenge screen. */
  readonly challenge: {
    readonly title: string;
    /** The picker's legend and each level's name. */
    readonly picker: string;
    readonly levels: { readonly easy: string; readonly medium: string; readonly hard: string };
    /** Appended to a solved challenge's name in the picker. */
    readonly solvedMark: string;
    readonly goal: string;
    readonly findKey: string;
    readonly defending: string;
    readonly finish: string;
    /** A wrong key move: where the defender would hold out (board and cell, 1–9). */
    readonly saved: (board: number, cell: number) => string;
    readonly missed: string;
    readonly solved: string;
    readonly retry: string;
    readonly next: string;
    readonly exit: string;
  };
  /** The classic tic tac toe screen. */
  readonly classic: {
    /** Flap word after the player and the arrow while the game goes on (five letters). */
    readonly flapTurn: string;
    readonly opening: string;
    /** The last move; whose turn it is shows on the departure row and the turn tag. */
    readonly played: (mover: string, cell: number) => string;
    readonly won: (winner: string) => string;
    readonly drawn: string;
    readonly rejected: (reason: 'game-over' | 'invalid-coordinates' | 'cell-occupied') => string;
    readonly status: {
      readonly turn: (next: string) => string;
      readonly won: (winner: string) => string;
      readonly drawn: string;
    };
    readonly board: string;
    readonly cell: (cell: number, mark: string | null) => string;
  };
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
  /** The history of a game: results against the computer by level and the latest games. */
  readonly history: {
    readonly open: string;
    readonly title: (game: string) => string;
    readonly back: string;
    /** The two parts of the history, as tabs on phones. */
    readonly sections: string;
    readonly results: string;
    readonly byLevel: string;
    readonly level: string;
    readonly wins: string;
    readonly draws: string;
    readonly losses: string;
    readonly humans: (count: number) => string;
    readonly recent: string;
    readonly empty: (game: string) => string;
    readonly won: string;
    readonly lost: string;
    readonly draw: string;
    readonly winner: (name: string) => string;
    readonly moves: (count: number) => string;
    /** A board size's name, from its variant ('3' → 3×3). */
    readonly board: (variant: string) => string;
    /** Spoken form of the totals on the ticket's flaps. */
    readonly totals: (wins: number, draws: number, losses: number) => string;
    /** One letter each for the flaps: a win, a draw and a loss against the computer. */
    readonly flapResult: { readonly won: string; readonly drawn: string; readonly lost: string };
    readonly strip: (count: number) => string;
    readonly playFirst: string;
    readonly error: string;
    readonly onlineNote: string;
    readonly form: string;
    readonly formHint: string;
    readonly formRow: (name: string, wins: number, draws: number, losses: number) => string;
    readonly length: string;
    readonly lengthLabel: (count: number, least: number, most: number) => string;
    readonly legend: {
      readonly won: string;
      readonly drawn: string;
      readonly lost: string;
      readonly people: string;
    };
  };
  /** The Dots and Boxes screen. */
  readonly dots: {
    /** Flap word after the player and the arrow while the game goes on (five letters). */
    readonly flapTurn: string;
    readonly opening: string;
    /** A line that closed nothing; whose turn it is shows on the departure row and the turn tag. */
    readonly drew: (mover: string) => string;
    readonly closed: (mover: string, boxes: number) => string;
    readonly won: (winner: string, theirs: number, others: number) => string;
    readonly drawn: string;
    readonly rejected: (reason: 'game-over' | 'invalid-coordinates' | 'line-taken') => string;
    readonly status: {
      readonly turn: (next: string) => string;
      readonly won: (winner: string) => string;
      readonly drawn: string;
    };
    /** The boxes each player holds in the game on the board, for screen readers. */
    readonly tallyStatus: (x: number, o: number) => string;
    readonly board: string;
    /** A line's accessible name: rows and columns of dots counted from 1. */
    readonly line: (
      orientation: 'h' | 'v',
      row: number,
      col: number,
      owner: string | null,
    ) => string;
    readonly size: string;
    readonly sizeName: (boxes: number) => string;
    readonly confirmSize: string;
    readonly howToPlay: {
      readonly title: string;
      readonly intro: string;
      readonly draw: string;
      readonly close: string;
      readonly careful: string;
      readonly win: string;
    };
  };
  /** The Ship Sink screen. `cell` arrives as players name it (`F4`); `rival` is the rival's name. */
  readonly fleet: {
    /** Flap words, at most 7 letters: the outcome of the last shot, and the phases. */
    readonly flap: {
      readonly water: string;
      readonly hit: string;
      readonly sunk: string;
      readonly fleet: string;
      readonly fire: string;
      readonly won: string;
      readonly lost: string;
    };
    readonly placing: string;
    readonly waitingFleet: (rival: string) => string;
    readonly yourTurn: string;
    /** The rival fires first, before any shot: this player waits. */
    readonly rivalTurn: (rival: string) => string;
    /** This player's last shot missed, said again when the rival's volley ends: `B2: agua.` */
    readonly yourMiss: (cell: string) => string;
    readonly aiming: (cell: string) => string;
    /** Aiming right after the rival's miss handed the turn back: both said in one sentence. */
    readonly aimingAfterMiss: (rival: string, missed: string, cell: string) => string;
    readonly pending: (cell: string) => string;
    /** The person's last shot: water passes the turn, a hit or a sinking shot fires again. */
    readonly yourShot: (cell: string, outcome: 'water' | 'hit' | 'sunk', ship: string) => string;
    /** The rival's last shot, at the person's waters. */
    readonly rivalShot: (
      rival: string,
      cell: string,
      outcome: 'water' | 'hit' | 'sunk',
      ship: string,
    ) => string;
    readonly won: (rival: string) => string;
    readonly lost: (rival: string) => string;
    readonly rejected: (reason: FleetRejection) => string;
    readonly problem: (problem: FleetProblem) => string;
    readonly ships: Readonly<Record<ShipId, string>>;
    readonly rivalFleet: string;
    readonly yourFleet: string;
    readonly afloat: (count: number) => string;
    readonly rivalWaters: string;
    readonly yourWaters: string;
    /** A cell's accessible name: its name and what is known of it. */
    readonly cell: (
      cell: string,
      state: 'unknown' | 'water' | 'rim' | 'hit' | 'sunk' | 'pending' | 'ship' | 'shipHit',
    ) => string;
    /** A ship in a fleet strip, for screen readers: its name, length and state. */
    readonly shipState: (ship: string, length: number, hits: number, sunk: boolean) => string;
    readonly fire: string;
    /** The thumbnail as a magnifier: shows this player's waters on the big board, and back. */
    readonly lookAtOwn: string;
    readonly lookAtRival: string;
    readonly shuffle: string;
    readonly rotate: string;
    readonly confirmFleet: string;
    /** Online, before the other player joins: the fleet can be arranged, not confirmed. */
    readonly awaitingRival: string;
    readonly selected: (ship: string) => string;
    readonly howToPlay: {
      readonly title: string;
      readonly intro: string;
      readonly place: string;
      readonly fire: string;
      readonly again: string;
      readonly win: string;
    };
  };
  /**
   * The Code Crack screen. Codes arrive as digits (`'0193'`); names are players' names (the
   * computer's train, "Rival" online). A clue is said with `clue` before it goes into a sentence.
   */
  readonly crack: {
    /** Flap words, at most 8 letters, for the phases; the result shows the code itself. */
    readonly flap: { readonly code: string; readonly guess: string };
    /** A clue in words: "1 asiento, 2 vagones". */
    readonly clue: (seats: number, coaches: number) => string;
    /** This player sets the code. */
    readonly setYours: (length: number) => string;
    /** On one device: the setter sets it while the breaker looks away. */
    readonly setLocal: (setter: string, breaker: string, length: number) => string;
    readonly rivalSets: (rival: string) => string;
    /** Before the first guess: this player guesses, or (as the setter) the rival does. */
    readonly guessYours: (left: number) => string;
    readonly rivalGuesses: (rival: string, left: number) => string;
    /** The last guess and its clue, by this player or by `who`; `left` tickets remain. */
    readonly yourClue: (code: string, clue: string, left: number) => string;
    readonly theirClue: (who: string, code: string, clue: string, left: number) => string;
    readonly pending: (code: string) => string;
    /** This player cracked the code / held theirs / ran out / had theirs cracked. */
    readonly youCracked: (guesses: number) => string;
    readonly youHeld: (rival: string) => string;
    readonly youFailed: (code: string) => string;
    readonly theyCracked: (rival: string, guesses: number) => string;
    /** On one device, the result named for both. */
    readonly localCracked: (breaker: string, guesses: number) => string;
    readonly localHeld: (setter: string, code: string) => string;
    readonly rejected: (reason: CrackRejection) => string;
    /** The ticket machine and its blank ticket. */
    readonly machine: string;
    readonly ticketNumber: (number: number, limit: number) => string;
    readonly codeTicket: string;
    /** A slot of the blank ticket, for screen readers: its seat and digit (null: empty). */
    readonly slot: (seat: number, digit: string | null) => string;
    readonly erase: string;
    readonly try: string;
    readonly set: string;
    /** The roll of tickets tried, and one ticket in it. */
    readonly roll: string;
    readonly ticket: (number: number, code: string, clue: string) => string;
    /**
     * The beginner's help on a ticket, digit by digit: in its seat, on the train elsewhere, or off
     * it ("0 en su asiento, 1 en otro asiento, 2 fuera").
     */
    readonly marks: (
      marks: readonly { readonly digit: string; readonly mark: 'seat' | 'coach' | 'off' }[],
    ) => string;
    readonly emptyRoll: (limit: number) => string;
    /** The code on its stub: this player's own, or sealed. */
    readonly yourCode: string;
    readonly sealed: string;
    /** On one device, between setting the code and the first guess. */
    readonly curtain: {
      readonly title: (breaker: string) => string;
      readonly body: (setter: string) => string;
      readonly ready: string;
    };
    /** The code length in settings. */
    readonly length: string;
    readonly lengthName: (digits: number) => string;
    readonly confirmLength: string;
    readonly howToPlay: {
      readonly title: string;
      readonly intro: string;
      readonly set: string;
      readonly seat: string;
      readonly coach: string;
      readonly win: string;
    };
  };
  /** Each game's name, in the game library. */
  readonly games: Readonly<Record<GameId, string>>;
  /** The player cards around every game. */
  readonly players: {
    /** The series wins beside a game's own figure (Dots and Boxes' boxes). */
    readonly won: string;
  };
  /** The chat between the two players of an online room. */
  readonly chat: {
    /** The floating button's name, with the unread count when there is one. */
    readonly open: (unread: number) => string;
    readonly title: string;
    readonly close: string;
    readonly empty: string;
    readonly placeholder: string;
    readonly send: string;
    /** Characters left, shown near the limit. */
    readonly left: (count: number) => string;
    readonly sending: string;
    readonly refused: (reason: 'too-fast' | 'invalid') => string;
    readonly retry: string;
    readonly discard: string;
    /** Who wrote a message, for screen readers: this player or the rival. */
    readonly you: string;
    readonly rival: string;
    /** The glimpse of a message that just came in. */
    readonly incoming: (text: string) => string;
  };
  /** Online play by invitation: a private room and its link. */
  readonly online: {
    readonly title: string;
    /** The masthead's button that opens the room's details; its state for screen readers. */
    readonly room: string;
    /** The room button's name: all well, or the room's note. */
    readonly roomState: (note: string | null) => string;
    readonly invite: string;
    readonly inviteHint: string;
    readonly creating: string;
    readonly createFailed: string;
    /** This device's player, when no name was typed. */
    readonly you: string;
    readonly rival: string;
    readonly waitingHint: string;
    readonly link: string;
    readonly share: string;
    readonly copy: string;
    readonly copied: string;
    readonly shareText: (game: string) => string;
    readonly connecting: string;
    readonly reconnecting: string;
    readonly rivalAway: string;
    readonly leave: string;
    readonly retry: string;
    readonly playHere: string;
    /** This device left the room and came back (the browser's back button, the link again). */
    readonly left: string;
    readonly leftHint: string;
    readonly rejoin: string;
    /** A player's presence, after their name: connected, gone, or not in the room yet. */
    readonly here: string;
    readonly away: string;
    readonly notYet: string;
    /** Why this device cannot play in the room. */
    readonly problems: Readonly<Record<'missing' | 'full' | 'expired' | 'unreachable', string>>;
  };
  /** The library of games: the aside on wide screens, the games dialog elsewhere. */
  /** Focus mode: the game alone, the rest of the page put away. */
  readonly focus: { readonly enter: string; readonly exit: string; readonly unread: string };
  readonly library: {
    readonly open: string;
    readonly title: string;
    readonly close: string;
    /** Folds the aside to a rail and unfolds it again (wide screens). */
    readonly hide: string;
    readonly show: string;
    /** The badge on the game on screen. */
    readonly playing: string;
    /** One line per game; a game added to the catalog needs one in every language. */
    readonly blurbs: Readonly<Record<GameId, string>>;
  };
  readonly account: AccountMessages;
  /** The screen every start lands on: the next trip (a game to resume or start) and every game. */
  readonly launcher: {
    /** The next trip's region. */
    readonly trip: string;
    readonly play: string;
    readonly resume: string;
    /** The primary action's accessible name, with the game it boards. */
    readonly boardGame: (action: string, game: string) => string;
    readonly over: string;
    /** The series so far: a person's wins, the other side's, the draws. */
    readonly score: (first: number, second: number, draws: number) => string;
    /** A room this device holds a seat in, to go back to. */
    readonly room: (game: string) => string;
    /** The moving tape behind the games: the hall's announcement before the games' names. */
    readonly departures: string;
    /** The other language, offered from the launcher's head. */
    readonly otherLang: string;
  };
  readonly settings: {
    readonly open: string;
    readonly title: string;
    readonly close: string;
    /** Who this device plays against: the computer, a second person here, or someone online. */
    readonly mode: string;
    readonly modes: Readonly<Record<PlayMode, string>>;
    /** The third answer to `mode`: a private room, created only from its invitation button. */
    readonly onlineMode: string;
    readonly level: string;
    readonly levels: {
      readonly beginner: string;
      readonly intermediate: string;
      readonly advanced: string;
    };
    /** The players' names. */
    readonly players: string;
    readonly playerName: (index: number) => string;
    readonly language: string;
    readonly motion: string;
    readonly motionSystem: string;
    readonly motionFull: string;
    readonly motionReduced: string;
    readonly autoZoom: string;
    readonly autoZoomHint: string;
    readonly hints: string;
    readonly hintsHint: string;
    readonly design: string;
    readonly designs: { readonly departures: string; readonly 'departures-contrast': string };
    readonly newSeries: string;
    readonly confirmNewSeries: string;
    /** Second press that applies a new mode or level and clears the score. */
    readonly confirmModeChange: string;
    /** Reopens the how-to-play ticket. */
    readonly howToPlay: string;
    readonly challenges: string;
    /** The tab list's accessible name. */
    readonly sections: string;
    readonly sectionNames: {
      readonly game: string;
      readonly players: string;
      readonly app: string;
    };
  };
}
