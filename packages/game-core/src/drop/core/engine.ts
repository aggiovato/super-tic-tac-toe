import type { Mark, Player } from '@tictac';
import {
  COLUMNS,
  ROWS,
  RULES_VERSION,
  TRAIN,
  type GameState,
  type GameStatus,
  type Move,
  type MoveResult,
} from './models';

const other = (player: Player): Player => (player === 'X' ? 'O' : 'X');

/** The cell at `row`, `column`. */
export const cellAt = (row: number, column: number): number => row * COLUMNS + column;

/** The four directions a train can lie along: across, down, and both diagonals. */
const DIRECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

/** An empty yard, X to move. */
export function initialState(): GameState {
  return {
    rulesVersion: RULES_VERSION,
    cells: Array.from({ length: COLUMNS * ROWS }, (): Mark => null),
    turn: 'X',
    status: { kind: 'in-progress' },
    moves: [],
    revision: 0,
  };
}

/** The row a coach rolled down `column` comes to rest on, or -1 when the track is full. */
export function landingRow(cells: readonly Mark[], column: number): number {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (cells[cellAt(row, column)] === null) {
      return row;
    }
  }
  return -1;
}

/** Every track with room while the game is in progress, left to right. */
export function legalMoves(state: GameState): Move[] {
  if (state.status.kind !== 'in-progress') {
    return [];
  }
  return Array.from({ length: COLUMNS }, (_, column) => ({ column })).filter(
    ({ column }) => state.cells[cellAt(0, column)] === null,
  );
}

/**
 * The longest run of `player`'s coaches through `row`, `column` that makes a train (at least
 * four), its cells in order along the line; null when none does. Across is tried first, then
 * down and the diagonals.
 */
export function trainThrough(
  cells: readonly Mark[],
  row: number,
  column: number,
  player: Player,
): number[] | null {
  const owns = (r: number, c: number): boolean =>
    r >= 0 && r < ROWS && c >= 0 && c < COLUMNS && cells[cellAt(r, c)] === player;
  let best: number[] | null = null;
  for (const [dr, dc] of DIRECTIONS) {
    let start = 0;
    while (owns(row - (start + 1) * dr, column - (start + 1) * dc)) start++;
    let end = 0;
    while (owns(row + (end + 1) * dr, column + (end + 1) * dc)) end++;
    const length = start + end + 1;
    if (length >= TRAIN && length > (best?.length ?? 0)) {
      best = Array.from({ length }, (_, i) =>
        cellAt(row + (i - start) * dr, column + (i - start) * dc),
      );
    }
  }
  return best;
}

/**
 * Lets the player to move roll a coach down `move.column`. Rejections, checked in this order: the
 * game is over, the column is not an integer 0–6, the track is full. A train of four wins at once,
 * a full yard with no train is a draw (a train on the last place wins).
 */
export function applyMove(state: GameState, move: Move): MoveResult {
  if (state.status.kind !== 'in-progress') {
    return { ok: false, reason: 'game-over', state };
  }
  if (!Number.isInteger(move.column) || move.column < 0 || move.column >= COLUMNS) {
    return { ok: false, reason: 'invalid-coordinates', state };
  }
  const row = landingRow(state.cells, move.column);
  if (row < 0) {
    return { ok: false, reason: 'column-full', state };
  }
  const mover = state.turn;
  const landed = cellAt(row, move.column);
  const cells = state.cells.map((mark, index) => (index === landed ? mover : mark));
  const line = trainThrough(cells, row, move.column, mover);
  const status: GameStatus = line
    ? { kind: 'won', winner: mover, line }
    : cells.every((mark) => mark !== null)
      ? { kind: 'drawn' }
      : { kind: 'in-progress' };
  return {
    ok: true,
    state: {
      ...state,
      cells,
      turn: other(mover),
      status,
      moves: [...state.moves, { column: move.column }],
      revision: state.revision + 1,
    },
  };
}

/** Whether two moves are the same move. */
export const sameMove = (a: Move, b: Move): boolean => a.column === b.column;
