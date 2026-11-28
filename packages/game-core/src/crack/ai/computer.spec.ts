import {
  applyMove,
  type GameState,
  isCode,
  type Length,
  randomCode,
  startOf,
  viewOf,
} from '@crack/core';
import { CODE, OPENING, play } from '@crack/core/testing';
import { createRandom } from '@tictac';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { candidatesOf, chooseMove, type Level, LEVELS } from './computer';

/** The computer, as the breaker, plays a whole game against a seeded code; its guesses, in order. */
function crack(length: Length, level: Level, seed: number): GameState {
  const code = randomCode(length, createRandom(seed));
  let state = play(code);
  while (state.status.kind === 'in-progress') {
    const move = chooseMove(viewOf(state, 'X'), { level, seed: seed * 31 + 7 });
    if (!move) throw new Error('The breaker passed');
    const result = applyMove(state, move);
    if (!result.ok) throw new Error(`An illegal guess: ${result.reason}`);
    state = result.state;
  }
  return state;
}

/** Guesses to crack 40 seeded codes of four digits, on average. */
const mean = (level: Level): number =>
  Array.from({ length: 40 }, (_, seed) => crack(4, level, seed + 1).guesses.length).reduce(
    (sum, guesses) => sum + guesses,
    0,
  ) / 40;

describe('the computer setting the code', () => {
  it('sets a legal code from the seed, the same one for the same seed', () => {
    const view = startOf('5', 'O');
    const move = chooseMove(view, { level: 'beginner', seed: 42 });
    expect(move?.kind).toBe('set');
    expect(isCode(move?.code, 5)).toBe(true);
    expect(chooseMove(view, { level: 'advanced', seed: 42 })).toEqual(move);
  });

  it('waits while the other player sets it, and never guesses its own code', () => {
    expect(chooseMove(startOf('4', 'X'), { level: 'advanced', seed: 1 })).toBeNull();
    expect(chooseMove(viewOf(play(CODE), 'O'), { level: 'advanced', seed: 1 })).toBeNull();
  });
});

describe('the computer guessing', () => {
  it('reads only its view: refuses the whole game and an unknown level', () => {
    expect(() => chooseMove(play(CODE), { level: 'beginner', seed: 1 })).toThrow(/own view/);
    const view = viewOf(play(CODE), 'X');
    expect(() => chooseMove(view, { level: 'expert' as Level, seed: 1 })).toThrow(/Unknown/);
  });

  it('waits for the clue of its last guess, and stops once the game is over', () => {
    const sent = applyMove(viewOf(play(CODE), 'X'), { kind: 'guess', code: '0123' });
    expect(chooseMove(sent.state, { level: 'advanced', seed: 1 })).toBeNull();
    const over = viewOf(play(CODE, CODE), 'X');
    expect(chooseMove(over, { level: 'advanced', seed: 1 })).toBeNull();
  });

  it('guesses the same from the same view and seed, whatever code hides behind it', () => {
    fc.assert(
      fc.property(fc.nat(), fc.constantFrom(...LEVELS), (seed, level) => {
        const view = viewOf(play(CODE, OPENING), 'X');
        const move = chooseMove(view, { level, seed });
        expect(chooseMove({ ...view }, { level, seed })).toEqual(move);
        expect(move?.kind).toBe('guess');
      }),
      { numRuns: 30 },
    );
  });

  it('only guesses codes the clues allow at the intermediate level', () => {
    const view = viewOf(play(CODE, OPENING), 'X');
    const left = candidatesOf(
      ['0193', '0912', '9013', '4567'],
      view.guesses.flatMap((guess) =>
        guess.clue === 'pending' ? [] : [{ ...guess, clue: guess.clue }],
      ),
    );
    expect(left).toEqual(['0193']);
    for (let seed = 0; seed < 20; seed++) {
      const move = chooseMove(view, { level: 'intermediate', seed });
      const fits = candidatesOf(
        [move?.code ?? ''],
        [
          { code: '0123', clue: { seats: 3, coaches: 0 } },
          { code: '4567', clue: { seats: 0, coaches: 0 } },
          { code: '0918', clue: { seats: 1, coaches: 2 } },
        ],
      );
      expect(fits).toHaveLength(1);
    }
  });

  it('plays legal games to the end at every level and length', () => {
    for (const level of LEVELS) {
      for (const length of [3, 4, 5] as const) {
        const state = crack(length, level, 3);
        expect(state.phase).toBe('over');
      }
    }
  });

  it('cracks every code within seven guesses at the advanced level', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const state = crack(4, 'advanced', seed);
      expect(state.status).toEqual({ kind: 'won', winner: 'X' });
      expect(state.guesses.length).toBeLessThanOrEqual(7);
    }
  });

  // 120 whole games (40 codes at each level): about a second here, past Vitest's 5 s default under
  // coverage on a CI runner.
  it('needs more guesses the weaker it plays', () => {
    const [beginner, intermediate, advanced] = LEVELS.map(mean);
    expect(beginner).toBeGreaterThan((intermediate ?? 0) + 1);
    expect(intermediate).toBeGreaterThan(advanced ?? 0);
  }, 30_000);

  it('keeps a turn on five digits within the advanced budget', () => {
    const view = viewOf(play('01234', '56789'), 'X');
    const started = performance.now();
    chooseMove(view, { level: 'advanced', seed: 9 });
    expect(performance.now() - started).toBeLessThan(800);
  });
});
