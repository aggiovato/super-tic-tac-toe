import { letterOf, SETTER, type GameState, type Move } from '@spell/core';
import { createRandom, turnSeed } from '@tictac';

/** How strong the Stop Spell computer plays, weakest first. It only ever sets the word. */
export type Level = 'beginner' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

export interface ComputerOptions {
  readonly level: Level;
  /** Integer seed for the whole game; the turn mixes it with the revision. */
  readonly seed: number;
  /** The words to choose from: the language the person plays in. */
  readonly words: readonly string[];
}

/** The word lengths each level picks from: short and common first, long last. */
const LENGTHS: Readonly<Record<Level, readonly [number, number]>> = {
  beginner: [4, 6],
  intermediate: [6, 8],
  advanced: [8, 12],
};

/** Letters in a word (accents fold to their letter: `camión` has six). */
const lettersIn = (word: string): number => [...word].filter((char) => letterOf(char)).length;

/** A word for `level`, picked at random by the seed among those of its lengths (any repeats). */
export function chooseWord(words: readonly string[], level: Level, seed: number): string {
  const [shortest, longest] = LENGTHS[level];
  const fitting = words.filter((word) => {
    const length = lettersIn(word);
    return length >= shortest && length <= longest;
  });
  const pool = fitting.length > 0 ? fitting : words;
  const word = pool[Math.floor(createRandom(seed)() * pool.length)];
  if (word === undefined) {
    throw new Error('No words to choose from');
  }
  return word;
}

/**
 * The computer's move: while the word is to be set and it is the setter, a word for its level;
 * null otherwise (against the computer the person always spells).
 */
export function chooseMove(state: GameState, { level, seed, words }: ComputerOptions): Move | null {
  if (!LEVELS.includes(level)) {
    throw new Error(`Unknown level: ${String(level)}`);
  }
  if (state.phase !== 'setting' || state.turn !== SETTER) {
    return null;
  }
  return { kind: 'set', word: chooseWord(words, level, turnSeed(seed, state.revision)) };
}
