import { createRandom } from '@tictac';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { randomCode } from './code';
import { applyMove, legalMoves } from './engine';
import { type GameState, LENGTHS } from './models';
import { CODE, MISSES, OPENING, play } from './testing';
import { redactMoves, replayView, viewOf } from './view';

describe('what each player sees', () => {
  it('shows the setter the code and every clue', () => {
    const state = play(CODE, OPENING);
    const seen = redactMoves(state, 'O');
    expect(seen[0]).toEqual({ kind: 'set', code: CODE });
    expect(seen[3]).toEqual({ kind: 'guess', code: '0918', clue: { seats: 1, coaches: 2 } });
    expect(viewOf(state, 'O')).toMatchObject({ viewer: 'O', code: CODE, guesses: state.guesses });
  });

  it('hides the code from the breaker until the end, keeping every clue', () => {
    const state = play(CODE, OPENING);
    const seen = redactMoves(state, 'X');
    expect(seen[0]).toEqual({ kind: 'set' });
    expect(JSON.stringify(seen[0])).not.toContain(CODE);
    const view = viewOf(state, 'X');
    expect(view).toMatchObject({ viewer: 'X', code: null, set: true, guesses: state.guesses });
    expect(view.turn).toBe('X');
  });

  it('shows the breaker the code once the game is over', () => {
    expect(redactMoves(play(CODE, MISSES), 'X')[0]).toEqual({ kind: 'set', code: CODE });
    expect(viewOf(play(CODE, '0193'), 'X').code).toBe(CODE);
  });

  it('keeps a guess of the breaker pending until its clue comes, and nothing else meanwhile', () => {
    const view = viewOf(play(CODE), 'X');
    const sent = applyMove(view, { kind: 'guess', code: '0123' });
    if (!sent.ok) throw new Error(sent.reason);
    expect(sent.state.guesses).toEqual([{ code: '0123', clue: 'pending' }]);
    expect(sent.state.status.kind).toBe('in-progress');
    expect(legalMoves(sent.state)).toEqual([]);
    expect(applyMove(sent.state, { kind: 'guess', code: '4567' })).toMatchObject({
      reason: 'pending',
    });
    // The room answers with the clue, and the view rebuilt from it wins at once.
    const won = replayView(
      [{ kind: 'set' }, { kind: 'guess', code: CODE, clue: { seats: 4, coaches: 0 } }],
      1,
      '4',
      'X',
    );
    expect(won).toMatchObject({ ok: true, state: { status: { kind: 'won', winner: 'X' } } });
  });

  it('refuses a setting without its code in the setter’s view', () => {
    expect(replayView([{ kind: 'set' }], 1, '4', 'O')).toMatchObject({ reason: 'invalid-code' });
  });

  it('agrees with the whole game on everything but the code, which only the clues locate', () => {
    fc.assert(
      fc.property(
        fc.nat(),
        fc.constantFrom(...LENGTHS),
        fc.array(fc.nat(), { maxLength: 8 }),
        (seed, length, picks) => {
          const code = randomCode(length, createRandom(seed));
          let state: GameState = play(code);
          for (const pick of picks) {
            const moves = legalMoves(state);
            const move = moves[pick % Math.max(1, moves.length)];
            if (!move) break;
            const result = applyMove(state, move);
            if (result.ok) state = result.state;
          }
          const breaker = viewOf(state, 'X');
          const { code: hidden, viewer, moves, ...shared } = breaker;
          const { code: known, viewer: none, moves: all, ...whole } = state;
          expect(shared).toEqual(whole);
          expect(moves).toHaveLength(all.length);
          expect(none).toBeNull();
          expect(viewer).toBe('X');
          if (state.phase !== 'over') {
            expect(hidden).toBeNull();
            // No move the breaker is sent names the code.
            expect(JSON.stringify(redactMoves(state, 'X'))).not.toContain(`"code":"${known}"}`);
          }
        },
      ),
    );
  });
});
