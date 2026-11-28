import {
  allCodes,
  BREAKER,
  type Clue,
  type Code,
  clueOf,
  type GameState,
  type Guess,
  type Move,
  randomCode,
  sameClue,
  SETTER,
} from '@crack/core';
import { createRandom, type Random, turnSeed } from '@tictac';

/** How strong the Code Crack opponent plays, weakest first. */
export type Level = 'beginner' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

/** How many of its latest clues the beginner keeps in mind; it forgets the older ones. */
export const BEGINNER_MEMORY = 3;

/**
 * The advanced guesser weighs every code as a guess once this few candidates are left; before
 * that, a seeded sample of the candidates, so a turn stays well under its budget.
 */
export const WHOLE_POOL_BELOW = 160;
export const SAMPLE_SIZE = 320;

export interface ComputerOptions {
  readonly level: Level;
  /** Integer seed for the whole game; each turn mixes it with the revision. */
  readonly seed: number;
}

/** The guesses that came back with their clue. */
const answered = (guesses: readonly Guess[]) =>
  guesses.flatMap((guess) => (guess.clue === 'pending' ? [] : [{ ...guess, clue: guess.clue }]));

/** The codes every clue in `clues` still allows. */
export function candidatesOf(
  codes: readonly Code[],
  clues: readonly { readonly code: Code; readonly clue: Clue }[],
): Code[] {
  return codes.filter((code) =>
    clues.every((guess) => sameClue(clueOf(code, guess.code), guess.clue)),
  );
}

const pick = <T>(items: readonly T[], random: Random): T => {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('pick needs at least one item');
  return item;
};

/** Guesses anything its last few clues allow: it soon forgets what the earlier ones ruled out. */
function beginner(view: GameState, random: Random): Code {
  const tried = new Set(view.guesses.map((guess) => guess.code));
  const fresh = allCodes(view.length).filter((code) => !tried.has(code));
  const recent = candidatesOf(fresh, answered(view.guesses).slice(-BEGINNER_MEMORY));
  return pick(recent.length > 0 ? recent : fresh, random);
}

/** Guesses one of the codes every clue still allows, at random. */
function intermediate(view: GameState, random: Random): Code {
  const left = candidatesOf(allCodes(view.length), answered(view.guesses));
  return pick(left.length > 0 ? left : allCodes(view.length), random);
}

/**
 * The guess whose clue leaves the fewest candidates on average (a candidate first when several
 * tie, as it may crack the code at once). The first guess is any code: every one splits the same way.
 */
function advanced(view: GameState, random: Random): Code {
  const clues = answered(view.guesses);
  if (clues.length === 0) return randomCode(view.length, random);
  const left = candidatesOf(allCodes(view.length), clues);
  if (left.length <= 2) return pick(left.length > 0 ? left : allCodes(view.length), random);
  const tried = new Set(view.guesses.map((guess) => guess.code));
  const pool =
    left.length < WHOLE_POOL_BELOW
      ? allCodes(view.length).filter((code) => !tried.has(code))
      : sample(left, SAMPLE_SIZE, random);
  const possible = new Set(left);
  const packedLeft = left.map(pack);
  let best: Code[] = [];
  let bestScore = Infinity;
  for (const guess of pool) {
    // A crack ends the game, so its group never counts against the guess.
    const score = spread(guess, packedLeft, view.length) * 2 - (possible.has(guess) ? 1 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = [guess];
    } else if (score === bestScore) {
      best.push(guess);
    }
  }
  return pick(best, random);
}

/** A code as the guesser reads it fast: its digits, and which digits it holds as bits. */
interface Packed {
  readonly digits: readonly number[];
  readonly mask: number;
}

const packed = new Map<Code, Packed>();

function pack(code: Code): Packed {
  let known = packed.get(code);
  if (!known) {
    const digits = [...code].map(Number);
    known = { digits, mask: digits.reduce((mask, digit) => mask | (1 << digit), 0) };
    packed.set(code, known);
  }
  return known;
}

/** How many bits are set in `mask` (at most ten). */
function bits(mask: number): number {
  let count = 0;
  for (let rest = mask; rest !== 0; rest &= rest - 1) count++;
  return count;
}

/**
 * How many candidates a clue to `guess` leaves, summed over every code it may hide (the sum of
 * each group's size squared): the lower, the fewer left on average. A crack leaves none. The same
 * count as `clueOf`, with digits and bit masks: this loop runs millions of times on a long code.
 */
function spread(guess: Code, left: readonly Packed[], length: number): number {
  const { digits, mask } = pack(guess);
  const groups = new Uint16Array(64);
  let sum = 0;
  for (const code of left) {
    let seats = 0;
    for (let i = 0; i < length; i++) if (code.digits[i] === digits[i]) seats++;
    if (seats === length) continue;
    const key = seats * 8 + bits(code.mask & mask) - seats;
    // A group growing from n to n + 1 adds 2n + 1 to the sum of squares.
    sum += 2 * (groups[key] ?? 0) + 1;
    groups[key] = (groups[key] ?? 0) + 1;
  }
  return sum;
}

/** Up to `size` items of `items`, drawn without repeats from `random`. */
function sample<T>(items: readonly T[], size: number, random: Random): T[] {
  if (items.length <= size) return [...items];
  const copy = [...items];
  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, size);
}

const GUESSERS: Readonly<Record<Level, (view: GameState, random: Random) => Code>> = {
  beginner,
  intermediate,
  advanced,
};

/**
 * The computer's move in its own view of the game, or null when it has none to make (it is not its
 * turn, its last guess waits for its clue, or the game is over). It reads only the view: as the
 * breaker, never the code, which its view does not hold until the end. Seeded by the game and the
 * revision, so the same game replays the same choices; its code comes from the seed alone.
 */
export function chooseMove(view: GameState, options: ComputerOptions): Move | null {
  if (!LEVELS.includes(options.level)) {
    throw new Error(`Unknown level: ${String(options.level)}`);
  }
  const me = view.viewer;
  if (me === null) {
    throw new Error('The computer plays from its own view, never the whole game');
  }
  if (view.phase === 'setting') {
    return me === SETTER
      ? { kind: 'set', code: randomCode(view.length, createRandom(options.seed >>> 0)) }
      : null;
  }
  const waiting = view.guesses.at(-1)?.clue === 'pending';
  if (view.phase !== 'guessing' || me !== BREAKER || waiting) {
    return null;
  }
  const random = createRandom(turnSeed(options.seed, view.revision));
  return { kind: 'guess', code: GUESSERS[options.level](view, random) };
}
