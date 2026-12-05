import { applyMove, initialState, type GameState } from '@drop/core';
import { describe, expect, it } from 'vitest';
import { chooseMove, LEVELS, type Level } from './computer';

const play = (...columns: number[]): GameState =>
  columns.reduce((state, column) => {
    const result = applyMove(state, { column });
    if (!result.ok) {
      throw new Error(`track ${column} refused: ${result.reason}`);
    }
    return result.state;
  }, initialState());

/** Plays `x` against `o` from the opening and returns how it ended. */
function match(x: Level, o: Level, seed: number): 'X' | 'O' | 'draw' {
  let state = initialState();
  while (state.status.kind === 'in-progress') {
    const move = chooseMove(state, { level: state.turn === 'X' ? x : o, seed });
    state = applyMove(state, move!).state;
  }
  return state.status.kind === 'won' ? state.status.winner : 'draw';
}

describe('the Disc Drop opponent', () => {
  it.each(LEVELS)('%s makes a train when it can', (level) => {
    // X has three across on tracks 0–2; track 3 wins.
    const state = play(0, 0, 1, 1, 2, 6);
    expect(chooseMove(state, { level, seed: 1 })).toEqual({ column: 3 });
  });

  it.each(['intermediate', 'advanced'] as const)('%s always stops the rival’s train', (level) => {
    for (let seed = 0; seed < 20; seed++) {
      // O to move; X threatens track 3 across the bottom.
      const state = play(0, 6, 1, 6, 2);
      expect(chooseMove(state, { level, seed })).toEqual({ column: 3 });
    }
  });

  it('beginner lets a train through now and then', () => {
    const state = play(0, 6, 1, 6, 2);
    const picks = Array.from({ length: 40 }, (_, seed) =>
      chooseMove(state, { level: 'beginner', seed }),
    );
    expect(picks.some((move) => move?.column !== 3)).toBe(true);
    expect(picks.some((move) => move?.column === 3)).toBe(true);
  });

  it('plays the same move for the same seed, and none once the game is over', () => {
    const state = play(3, 3, 2);
    for (const level of LEVELS) {
      expect(chooseMove(state, { level, seed: 7 })).toEqual(chooseMove(state, { level, seed: 7 }));
    }
    expect(chooseMove(play(0, 0, 1, 1, 2, 2, 3), { level: 'advanced', seed: 1 })).toBeNull();
  });

  it('gets stronger with each level', () => {
    const seeds = Array.from({ length: 6 }, (_, seed) => seed);
    const wins = (strong: Level, weak: Level): number =>
      seeds.filter((seed) => match(strong, weak, seed) === 'X').length +
      seeds.filter((seed) => match(weak, strong, seed) === 'O').length;
    expect(wins('intermediate', 'beginner')).toBeGreaterThanOrEqual(10);
    expect(wins('advanced', 'intermediate')).toBeGreaterThanOrEqual(7);
  }, 60_000);

  it('thinks quickly enough at its strongest, even on an open yard', () => {
    const started = performance.now();
    chooseMove(play(3), { level: 'advanced', seed: 3 });
    chooseMove(play(3, 3, 2, 4), { level: 'advanced', seed: 3 });
    expect(performance.now() - started).toBeLessThan(1500);
  });
});
