import type { Random } from '@tictac';
import { type Clue, type Code, DEFAULT_LENGTH, LENGTHS, type Length } from './models';

/**
 * A variant: the code's length, and after a slash the breaker's guesses when they are not the
 * usual (`'4'`, or `'4/9'` against the computer, whose limit goes by its level).
 */
const VARIANT = /^(\d)(?:\/(\d{1,2}))?$/;

/** The length a variant names ('3', '4/9'…), or null when it names none of the offered ones. */
export function lengthOf(variant: string): Length | null {
  const length = Number(VARIANT.exec(variant)?.[1]);
  return LENGTHS.find((offered) => offered === length) ?? null;
}

/** The length a game's variant names; an empty or unknown variant is the default length. */
export const lengthOfVariant = (variant: string): Length => lengthOf(variant) ?? DEFAULT_LENGTH;

/** The variant that names `length`, as games and records store it. */
export const variantOf = (length: Length): string => String(length);

/** Guesses the breaker has for a code of `length` between two people (and online): 8, 10 or 12. */
export const limitOf = (length: Length): number => length * 2 + 2;

/**
 * Guesses against the computer, by its level (0 the first): five for three digits at the first
 * level, two more per digit, one more per level (3 digits: 5, 6, 7; 4: 7, 8, 9; 5: 9, 10, 11).
 */
export const computerLimitOf = (length: Length, level: number): number => length * 2 - 1 + level;

/** The guesses a variant gives: its own after the slash, or the usual for its length. */
export function limitOfVariant(variant: string): number {
  const limit = Number(VARIANT.exec(variant)?.[2]);
  return Number.isInteger(limit) && limit > 0 ? limit : limitOf(lengthOfVariant(variant));
}

/** The variant of a game against the computer at `level` (0 the first): its length and limit. */
export const computerVariantOf = (variant: string, level: number): string => {
  const length = lengthOfVariant(variant);
  return `${variantOf(length)}/${computerLimitOf(length, level)}`;
};

/** Whether `code` is a code of `length`: that many digits, none of them twice. */
export function isCode(code: unknown, length: Length): code is Code {
  return (
    typeof code === 'string' &&
    code.length === length &&
    /^[0-9]+$/.test(code) &&
    new Set(code).size === length
  );
}

/** What guessing `guess` learns about `code`: digits in their seat, and on the train elsewhere. */
export function clueOf(code: Code, guess: Code): Clue {
  let seats = 0;
  let common = 0;
  for (let i = 0; i < guess.length; i++) {
    const digit = guess[i] ?? '';
    if (code[i] === digit) seats++;
    if (code.includes(digit)) common++;
  }
  return { seats, coaches: common - seats };
}

/** Whether two clues say the same. */
export const sameClue = (a: Clue, b: Clue): boolean =>
  a.seats === b.seats && a.coaches === b.coaches;

/** Whether a clue cracks a code of `length`: every digit in its seat. */
export const cracks = (clue: Clue, length: number): boolean => clue.seats === length;

const cache = new Map<Length, readonly Code[]>();

/** Every code of `length`, in increasing order (720, 5040 or 30240 of them). */
export function allCodes(length: Length): readonly Code[] {
  const known = cache.get(length);
  if (known) return known;
  const codes: Code[] = [];
  const walk = (prefix: string): void => {
    if (prefix.length === length) {
      codes.push(prefix);
      return;
    }
    for (let digit = 0; digit <= 9; digit++) {
      const next = String(digit);
      if (!prefix.includes(next)) walk(prefix + next);
    }
  };
  walk('');
  cache.set(length, codes);
  return codes;
}

/** A code of `length` drawn from `random`: the same seed gives the same code. */
export function randomCode(length: Length, random: Random): Code {
  const digits = [...'0123456789'];
  // A partial Fisher–Yates shuffle: the first `length` digits are a uniform draw.
  for (let i = 0; i < length; i++) {
    const j = i + Math.floor(random() * (digits.length - i));
    [digits[i], digits[j]] = [digits[j] ?? '', digits[i] ?? ''];
  }
  return digits.slice(0, length).join('');
}

/** The default variant first, as the catalog lists a game's shapes. */
export const VARIANTS: readonly string[] = [
  variantOf(DEFAULT_LENGTH),
  ...LENGTHS.filter((length) => length !== DEFAULT_LENGTH).map(variantOf),
];
