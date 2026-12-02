import type { RejectionReason as CrackRejection } from '@crack/core';

/**
 * The Code Crack screen. Codes arrive as digits (`'0193'`); names are players' names (the
 * computer's train, "Rival" online). A clue is said with `clue` before it goes into a sentence.
 */
export interface CrackMessages {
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
}
