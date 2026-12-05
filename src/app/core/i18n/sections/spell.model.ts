import type { RejectionReason as SpellRejection } from '@spell/core';

/**
 * The Stop Spell screen: spell out the train's destination before it leaves. Words arrive
 * uppercase as written (`'CAMIÓN'`); names are players' names (the computer's, "Rival" online).
 * `left` is the minutes on the departure clock: the misses the speller has left.
 */
export interface SpellMessages {
  /**
   * Flap words, at most 7 letters: setting, guessing, the last letter's answer after it ("E SÍ",
   * "X NO": a word, never a count that could read as a player's symbol), and the two endings.
   */
  readonly flap: {
    readonly set: string;
    readonly guess: string;
    readonly hit: string;
    readonly miss: string;
    readonly aboard: string;
    readonly gone: string;
  };
  /** The board's labels: the destination, the clock ("SALE EN"), its unit, the misses. */
  readonly destination: string;
  readonly leavesIn: string;
  readonly minutes: string;
  readonly misses: string;
  /** This player sets the word / on one device the setter sets it / the rival sets it. */
  readonly setYours: string;
  readonly setLocal: (setter: string, speller: string) => string;
  readonly rivalSets: (rival: string) => string;
  /** Before the first letter: this player spells, or (as the setter) the rival does. */
  readonly guessYours: (left: number) => string;
  readonly rivalGuesses: (rival: string, left: number) => string;
  /** The last letter and what it found (`found` places, 0 for a miss), by this player or `who`. */
  readonly yourLetter: (letter: string, found: number, left: number) => string;
  readonly theirLetter: (who: string, letter: string, found: number, left: number) => string;
  readonly pending: (letter: string) => string;
  /** This player spelt it / held theirs / missed the train / had theirs spelt. */
  readonly youSpelt: string;
  readonly youHeld: (rival: string) => string;
  readonly youMissed: (word: string) => string;
  readonly theySpelt: (rival: string) => string;
  /** On one device, the result named for both. */
  readonly localSpelt: (speller: string) => string;
  readonly localHeld: (setter: string, word: string) => string;
  readonly rejected: (reason: SpellRejection) => string;
  /** For screen readers: the board, a place of the word, the clock. */
  readonly board: string;
  readonly place: (place: number, letter: string | null) => string;
  readonly clock: (left: number) => string;
  /** The ticket office keyboard, a key and how it went, erasing, setting the word. */
  readonly keyboard: string;
  readonly key: (letter: string, state: 'free' | 'found' | 'missed') => string;
  readonly erase: string;
  readonly set: string;
  /** The word on its stub while it is set: this player's own, or sealed. */
  readonly yourWord: string;
  readonly sealed: string;
  /** On one device, between setting the word and the first letter. */
  readonly curtain: {
    readonly title: (speller: string) => string;
    readonly body: (setter: string) => string;
    readonly ready: string;
  };
  readonly howToPlay: {
    readonly title: string;
    readonly intro: string;
    readonly set: string;
    readonly guess: string;
    readonly clock: string;
    readonly win: string;
  };
}
