import { ALPHABET, MAX_WORD, MIN_WORD } from './models';

/**
 * The letter a character counts as: uppercase with its accent dropped (Á is A, Ü is U), Ñ kept as
 * a letter of its own. Null for anything that is no letter of the alphabet.
 */
export function letterOf(char: string): string | null {
  // Composed first: a keyboard may send Ñ as N and a combining tilde.
  const upper = char.normalize('NFC').toUpperCase();
  const letter = upper === 'Ñ' ? 'Ñ' : upper.normalize('NFD').replace(/\p{M}/gu, '');
  return ALPHABET.includes(letter) ? letter : null;
}

/**
 * A word as the game keeps it: trimmed, composed (NFC: Ñ and Á one character each, however the
 * keyboard sent them) and uppercase, accents as written.
 */
export const wordOf = (raw: string): string => raw.trim().normalize('NFC').toUpperCase();

/** Whether `raw` makes a word: 3 to 14 letters of the alphabet (accents allowed), nothing else. */
export function isWord(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const chars = [...wordOf(raw)];
  return (
    chars.length >= MIN_WORD &&
    chars.length <= MAX_WORD &&
    chars.every((char) => letterOf(char) !== null)
  );
}

/** Where `letter` is in `word`, and the character written there (accent and all). */
export function find(word: string, letter: string): [number, string][] {
  return [...word].flatMap((char, at): [number, string][] =>
    letterOf(char) === letter ? [[at, char]] : [],
  );
}

/** Misses allowed between people, and the variants a game is played in. */
export const DEFAULT_LIMIT = 7;
export const VARIANTS: readonly string[] = [String(DEFAULT_LIMIT)];

/** The misses a variant allows: a whole number from 4 to 10, else the default. */
export function limitOfVariant(raw: string | undefined): number {
  const limit = Number(raw);
  return Number.isInteger(limit) && limit >= 4 && limit <= 10 ? limit : DEFAULT_LIMIT;
}

/** The variant a stored or chosen value stands for. */
export const variantOf = (raw: string | undefined): string => String(limitOfVariant(raw));

/** Against the computer, the misses by its level (beginner, intermediate, advanced): 8, 7, 6. */
export const computerVariantOf = (levelIndex: number): string => String(8 - levelIndex);
