import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { applyMove, cellAt, initialState, legalMoves } from './engine';
import { COLUMNS, ROWS, type GameState, type Move } from './models';
import { replay } from './replay';

/** Rolls coaches down the tracks in order from the opening and fails on the first refused move. */
const play = (...columns: number[]): GameState =>
  columns.reduce((state, column) => {
    const result = applyMove(state, { column });
    if (!result.ok) {
      throw new Error(`track ${column} refused: ${result.reason}`);
    }
    return result.state;
  }, initialState());

const BOTTOM = ROWS - 1;

describe('the Disc Drop engine', () => {
  it('opens on an empty yard with X to move and seven tracks to play', () => {
    const start = initialState();
    expect(start.cells).toHaveLength(42);
    expect(start.turn).toBe('X');
    expect(start.status).toEqual({ kind: 'in-progress' });
    expect(legalMoves(start)).toHaveLength(COLUMNS);
  });

  it('lets each coach roll to the lowest free place and alternates players', () => {
    const state = play(3, 3, 4);
    expect(state.cells[cellAt(BOTTOM, 3)]).toBe('X');
    expect(state.cells[cellAt(BOTTOM - 1, 3)]).toBe('O');
    expect(state.cells[cellAt(BOTTOM, 4)]).toBe('X');
    expect(state.turn).toBe('O');
    expect(state.revision).toBe(3);
    expect(state.moves).toEqual([{ column: 3 }, { column: 3 }, { column: 4 }]);
  });

  it('makes a train across', () => {
    const state = play(0, 0, 1, 1, 2, 2, 3);
    expect(state.status).toEqual({
      kind: 'won',
      winner: 'X',
      line: [0, 1, 2, 3].map((column) => cellAt(BOTTOM, column)),
    });
    expect(legalMoves(state)).toEqual([]);
  });

  it('makes a train down a track', () => {
    const state = play(6, 0, 6, 0, 6, 0, 6);
    expect(state.status).toMatchObject({ kind: 'won', winner: 'X' });
    expect(state.status.kind === 'won' && [...state.status.line].sort((a, b) => a - b)).toEqual(
      [BOTTOM - 3, BOTTOM - 2, BOTTOM - 1, BOTTOM].map((row) => cellAt(row, 6)),
    );
  });

  it('makes a train along both diagonals', () => {
    // X climbs from track 0 to track 3; O's coaches prop it up.
    const rising = play(0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3);
    expect(rising.status).toMatchObject({ kind: 'won', winner: 'X' });
    // The mirror image, from track 6 to track 3.
    const falling = play(6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3);
    expect(falling.status).toMatchObject({ kind: 'won', winner: 'X' });
  });

  it('names the whole run when one coach joins two into a train of five', () => {
    const state = play(0, 0, 1, 1, 3, 3, 4, 4, 2);
    expect(state.status.kind === 'won' && state.status.line).toEqual(
      [0, 1, 2, 3, 4].map((column) => cellAt(BOTTOM, column)),
    );
  });

  it('refuses in order: game over, then bad coordinates, then a full track', () => {
    const over = play(0, 0, 1, 1, 2, 2, 3);
    expect(applyMove(over, { column: 99 })).toMatchObject({ ok: false, reason: 'game-over' });
    const start = initialState();
    for (const column of [-1, 7, 2.5, Number.NaN]) {
      expect(applyMove(start, { column })).toMatchObject({
        ok: false,
        reason: 'invalid-coordinates',
        state: start,
      });
    }
    const full = play(0, 0, 0, 0, 0, 0);
    expect(legalMoves(full).map((move) => move.column)).not.toContain(0);
    expect(applyMove(full, { column: 0 })).toMatchObject({ ok: false, reason: 'column-full' });
  });

  it('draws a full yard with no train', () => {
    // Tracks filled in pairs of columns, shifting the pattern every two tracks so no four line up.
    const order = [0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 2, 3, 2, 3, 2, 3, 3, 2, 3, 2, 3, 2];
    const rest = [4, 5, 4, 5, 4, 5, 5, 4, 5, 4, 5, 4, 6, 6, 6, 6, 6, 6];
    const state = play(...order, ...rest);
    expect(state.status).toEqual({ kind: 'drawn' });
  });

  it('replays any legal game to the same state, and refuses another rules version', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 0, max: COLUMNS - 1 }), { maxLength: 60 }),
        (picks) => {
          let state = initialState();
          for (const pick of picks) {
            const moves: Move[] = legalMoves(state);
            if (moves.length === 0) break;
            const move = moves[pick % moves.length];
            const result = applyMove(state, move);
            expect(result.ok).toBe(true);
            state = result.state;
          }
          expect(replay(state.moves, 1)).toEqual({ ok: true, state });
          // Every column holds as many coaches as were rolled down it.
          expect(state.cells.filter((mark) => mark !== null)).toHaveLength(state.moves.length);
        },
      ),
    );
    expect(replay([], 2)).toEqual({ ok: false, reason: 'unsupported-rules-version' });
  });
});
