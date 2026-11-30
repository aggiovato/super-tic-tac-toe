import { createRandom } from '@tictac';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  allCodes,
  clueOf,
  computerLimitOf,
  computerVariantOf,
  isCode,
  lengthOfVariant,
  limitOf,
  limitOfVariant,
  randomCode,
  VARIANTS,
  variantOf,
} from './code';
import { applyMove, guessesLeft, initialState, legalMoves, sameMove, startOf } from './engine';
import { LENGTHS, type GameState, type Move } from './models';
import { CODE, MISSES, OPENING, play } from './testing';
import { replay, viewOf } from './view';

describe('codes and clues', () => {
  it('counts a digit in its seat and a digit on the train in another seat', () => {
    expect(clueOf('0193', '0123')).toEqual({ seats: 3, coaches: 0 });
    expect(clueOf('0193', '0918')).toEqual({ seats: 1, coaches: 2 });
    expect(clueOf('0193', '3910')).toEqual({ seats: 0, coaches: 4 });
    expect(clueOf('0193', '4567')).toEqual({ seats: 0, coaches: 0 });
    expect(clueOf('0193', '0193')).toEqual({ seats: 4, coaches: 0 });
  });

  it('takes only distinct digits of the game length, a leading zero included', () => {
    expect(isCode('0193', 4)).toBe(true);
    expect(isCode('012', 3)).toBe(true);
    expect(isCode('01234', 5)).toBe(true);
    expect(isCode('0113', 4)).toBe(false);
    expect(isCode('019', 4)).toBe(false);
    expect(isCode('01a3', 4)).toBe(false);
    expect(isCode(' 193', 4)).toBe(false);
    expect(isCode(193, 3)).toBe(false);
  });

  it('lists every code once: 720, 5040 and 30240', () => {
    expect(LENGTHS.map((length) => allCodes(length).length)).toEqual([720, 5040, 30240]);
    expect(new Set(allCodes(4)).size).toBe(5040);
    expect(allCodes(4).every((code) => isCode(code, 4))).toBe(true);
  });

  it('draws a legal code from a seed, the same one for the same seed', () => {
    fc.assert(
      fc.property(fc.nat(), fc.constantFrom(...LENGTHS), (seed, length) => {
        const code = randomCode(length, createRandom(seed));
        expect(isCode(code, length)).toBe(true);
        expect(randomCode(length, createRandom(seed))).toBe(code);
      }),
    );
  });

  it('reads the variant as the length, four by default', () => {
    expect(VARIANTS).toEqual(['4', '3', '5']);
    expect(lengthOfVariant('3')).toBe(3);
    expect(lengthOfVariant('5')).toBe(5);
    expect(lengthOfVariant('')).toBe(4);
    expect(lengthOfVariant('9')).toBe(4);
    expect(variantOf(5)).toBe('5');
    expect(LENGTHS.map(limitOf)).toEqual([8, 10, 12]);
  });

  it('gives the computer’s breaker 5–7, 7–9 or 9–11 guesses by level, carried in the variant', () => {
    expect(
      LENGTHS.map((length) => [0, 1, 2].map((level) => computerLimitOf(length, level))),
    ).toEqual([
      [5, 6, 7],
      [7, 8, 9],
      [9, 10, 11],
    ]);
    expect(computerVariantOf('4', 1)).toBe('4/8');
    expect(computerVariantOf('3/5', 2)).toBe('3/7');
    expect(lengthOfVariant('3/5')).toBe(3);
    expect(limitOfVariant('3/5')).toBe(5);
    // A variant without its own limit, as every game saved before, keeps the usual one.
    expect(limitOfVariant('4')).toBe(10);
    expect(limitOfVariant('')).toBe(10);
    expect(startOf('5/9').limit).toBe(9);
  });

  it('ends a game against the computer when its own limit runs out', () => {
    const guesses = ['345', '346', '347', '348', '349'].map((code) => ({
      kind: 'guess' as const,
      code,
    }));
    const moves: Move[] = [{ kind: 'set', code: '012' }, ...guesses];
    expect(replay(moves, 1, '3/5')).toMatchObject({
      ok: true,
      state: { limit: 5, status: { kind: 'won', winner: 'O' } },
    });
    // The same guesses leave room in a game between people, which has eight.
    expect(replay(moves, 1, '3')).toMatchObject({
      ok: true,
      state: { status: { kind: 'in-progress' } },
    });
    // Each player's view keeps the game's own limit.
    const game = replay(moves.slice(0, 2), 1, '3/5');
    if (!game.ok) throw new Error(game.reason);
    expect(viewOf(game.state, 'X').limit).toBe(5);
  });
});

describe('setting the code', () => {
  it('starts with O to set it, nothing to guess yet', () => {
    const state = initialState(4);
    expect(state).toMatchObject({ phase: 'setting', turn: 'O', set: false, code: null, limit: 10 });
    expect(legalMoves(state)).toEqual([]);
    expect(startOf('3').length).toBe(3);
  });

  it('hands the turn to X once the code is set', () => {
    const state = play(CODE);
    expect(state).toMatchObject({ phase: 'guessing', turn: 'X', set: true, code: CODE });
    expect(state.moves).toEqual([{ kind: 'set', code: CODE }]);
    expect(legalMoves(state)).toHaveLength(5040);
  });

  it('refuses a code of another length, a repeated digit, a missing code and a second one', () => {
    const start = initialState(4);
    for (const code of ['012', '01234', '0113', 'abcd', undefined]) {
      const move: Move = code === undefined ? { kind: 'set' } : { kind: 'set', code };
      expect(applyMove(start, move)).toEqual({ ok: false, reason: 'invalid-code', state: start });
    }
    const set = play(CODE);
    expect(applyMove(set, { kind: 'set', code: '4567' })).toEqual({
      ok: false,
      reason: 'already-set',
      state: set,
    });
  });
});

describe('guessing', () => {
  it('punches each guess with its clue and counts the tickets left', () => {
    const state = play(CODE, OPENING);
    expect(state.guesses).toEqual([
      { code: '0123', clue: { seats: 3, coaches: 0 } },
      { code: '4567', clue: { seats: 0, coaches: 0 } },
      { code: '0918', clue: { seats: 1, coaches: 2 } },
    ]);
    expect(guessesLeft(state)).toBe(7);
    // The whole game stores bare guesses: the code says what they learn.
    expect(state.moves.at(-1)).toEqual({ kind: 'guess', code: '0918' });
    expect(state.turn).toBe('X');
  });

  it('wins for X on the guess that cracks the code', () => {
    const state = play(CODE, '0123 0193');
    expect(state.status).toEqual({ kind: 'won', winner: 'X' });
    expect(state.phase).toBe('over');
  });

  it('wins for O when the last ticket misses, and not one guess earlier', () => {
    const nine = play(CODE, MISSES.split(' ').slice(0, 9).join(' '));
    expect(nine.status.kind).toBe('in-progress');
    const ten = play(CODE, MISSES);
    expect(ten.status).toEqual({ kind: 'won', winner: 'O' });
    expect(guessesLeft(ten)).toBe(0);
    expect(applyMove(ten, { kind: 'guess', code: CODE })).toMatchObject({ reason: 'game-over' });
  });

  it('cracks on the last ticket for X, not for O', () => {
    const last = play(CODE, `${MISSES.split(' ').slice(0, 9).join(' ')} ${CODE}`);
    expect(last.status).toEqual({ kind: 'won', winner: 'X' });
  });

  it('refuses a guess before the code, a malformed one and a repeated one', () => {
    const start = initialState(4);
    expect(applyMove(start, { kind: 'guess', code: '0123' })).toMatchObject({ reason: 'setting' });
    const state = play(CODE, '0123');
    for (const [code, reason] of [
      ['0122', 'invalid-code'],
      ['01234', 'invalid-code'],
      ['0123', 'already-guessed'],
    ] as const) {
      expect(applyMove(state, { kind: 'guess', code })).toEqual({ ok: false, reason, state });
    }
    expect(legalMoves(state)).toHaveLength(5039);
  });

  it('plays the shorter and the longer codes with their own tickets', () => {
    expect(play('012', '345 012').status).toEqual({ kind: 'won', winner: 'X' });
    expect(play('01234').limit).toBe(12);
  });

  it('tells moves apart by kind and code', () => {
    expect(sameMove({ kind: 'guess', code: '0123' }, { kind: 'guess', code: '0123' })).toBe(true);
    expect(sameMove({ kind: 'guess', code: '0123' }, { kind: 'set', code: '0123' })).toBe(false);
    expect(sameMove({ kind: 'set' }, { kind: 'set', code: '0123' })).toBe(false);
  });
});

describe('replaying', () => {
  it('rebuilds the same game from its moves and variant', () => {
    const state = play(CODE, OPENING);
    expect(replay(state.moves, 1, '4')).toEqual({ ok: true, state });
    expect(replay(state.moves, 1, '')).toEqual({ ok: true, state });
  });

  it('refuses another rules version and stops at the first illegal move', () => {
    expect(replay([], 2, '4')).toEqual({ ok: false, reason: 'unsupported-rules-version' });
    const result = replay(
      [
        { kind: 'set', code: CODE },
        { kind: 'guess', code: '012' },
      ],
      1,
      '4',
    );
    expect(result).toMatchObject({ ok: false, reason: 'invalid-code', index: 1 });
  });

  it('keeps every reachable game legal: one ticket per guess, never past the limit', () => {
    fc.assert(
      fc.property(
        fc.nat(),
        fc.constantFrom(...LENGTHS),
        fc.array(fc.integer({ min: -2, max: 40_000 }), { maxLength: 16 }),
        (seed, length, picks) => {
          const random = createRandom(seed);
          let state: GameState = initialState(length);
          state = expectOk(applyMove(state, { kind: 'set', code: randomCode(length, random) }));
          for (const pick of picks) {
            const before = state;
            const moves = legalMoves(state);
            const wrong: Move[] = [
              { kind: 'set', code: '0123' },
              { kind: 'guess', code: '00' },
            ];
            const move = pick < 0 ? wrong[-pick - 1] : moves[pick % Math.max(1, moves.length)];
            if (!move) break;
            const result = applyMove(state, move);
            if (pick < 0) {
              expect(result).toMatchObject({ ok: false, state: before });
              continue;
            }
            state = expectOk(result);
            expect(state.guesses).toHaveLength(before.guesses.length + 1);
          }
          expect(state.guesses.length).toBeLessThanOrEqual(state.limit);
          expect(replay(state.moves, 1, String(length))).toEqual({ ok: true, state });
        },
      ),
    );
  });
});

function expectOk(result: ReturnType<typeof applyMove>): GameState {
  if (!result.ok) throw new Error(result.reason);
  return result.state;
}
