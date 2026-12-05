import { COLUMNS, legalMoves, ROWS, type GameState, type Move } from '@drop/core';
import { createRandom, pickWeighted, turnSeed, type Random } from '@tictac';

/** How strong the Disc Drop opponent plays, weakest first. */
export type Level = 'beginner' | 'intermediate' | 'advanced';
export const LEVELS: readonly Level[] = ['beginner', 'intermediate', 'advanced'];

export interface ComputerOptions {
  readonly level: Level;
  /** Integer seed for the whole game; each turn mixes it with the revision. */
  readonly seed: number;
}

/** How far each level looks ahead, in moves (its own and the rival's). */
const DEPTH: Readonly<Record<Exclude<Level, 'beginner'>, number>> = {
  intermediate: 4,
  advanced: 8,
};

/** Tracks tried centre first: the centre takes part in the most trains, so cut-offs come sooner. */
const ORDER: readonly number[] = [3, 2, 4, 1, 5, 0, 6];

/** A win's value; a sooner win is worth more, so the search goes for it. */
const WIN = 1_000_000;

/** Weight of a track for a loose pick: the centre most, the edges least. */
const columnWeight = ({ column }: Move): number => 4 - Math.abs(column - 3);

/**
 * The yard as the search plays it: a flat board of 0 (empty), 1 and 2, with each track's height,
 * changed and changed back in place, so a deep search allocates nothing.
 */
class Yard {
  readonly cells = new Int8Array(COLUMNS * ROWS);
  readonly heights = new Int8Array(COLUMNS);

  constructor(state: GameState) {
    state.cells.forEach((mark, cell) => {
      if (mark !== null) {
        this.cells[cell] = mark === 'X' ? 1 : 2;
      }
    });
    for (let column = 0; column < COLUMNS; column++) {
      let height = 0;
      while (height < ROWS && this.cells[(ROWS - 1 - height) * COLUMNS + column] !== 0) height++;
      this.heights[column] = height;
    }
  }

  canPlay(column: number): boolean {
    return this.heights[column] < ROWS;
  }

  play(column: number, piece: number): void {
    const row = ROWS - 1 - this.heights[column];
    this.cells[row * COLUMNS + column] = piece;
    this.heights[column]++;
  }

  undo(column: number): void {
    this.heights[column]--;
    const row = ROWS - 1 - this.heights[column];
    this.cells[row * COLUMNS + column] = 0;
  }

  /** Whether the top coach of `column` makes a train for its owner. */
  wins(column: number): boolean {
    const row = ROWS - this.heights[column];
    const piece = this.cells[row * COLUMNS + column];
    const owns = (r: number, c: number): boolean =>
      r >= 0 && r < ROWS && c >= 0 && c < COLUMNS && this.cells[r * COLUMNS + c] === piece;
    for (const [dr, dc] of [
      [0, 1],
      [1, 0],
      [1, 1],
      [1, -1],
    ] as const) {
      let run = 1;
      for (let i = 1; owns(row + i * dr, column + i * dc); i++) run++;
      for (let i = 1; owns(row - i * dr, column - i * dc); i++) run++;
      if (run >= 4) {
        return true;
      }
    }
    return false;
  }

  /** Whether a coach of `piece` down `column` would make a train. */
  winsWith(column: number, piece: number): boolean {
    if (!this.canPlay(column)) {
      return false;
    }
    this.play(column, piece);
    const wins = this.wins(column);
    this.undo(column);
    return wins;
  }

  /**
   * How good the yard looks for `piece`, without looking ahead: every window of four places
   * scores for the side alone in it (three coaches and a gap far more than two), and coaches on
   * the centre track count a little, as they take part in the most trains.
   */
  score(piece: number): number {
    const cells = this.cells;
    let total = 0;
    for (let row = 0; row < ROWS; row++) {
      const centre = cells[row * COLUMNS + 3];
      total += centre === piece ? 3 : centre === 0 ? 0 : -3;
    }
    for (let w = 0; w < WINDOWS.length; w += 4) {
      let mine = 0;
      let theirs = 0;
      for (let i = w; i < w + 4; i++) {
        const cell = cells[WINDOWS[i]];
        if (cell === piece) mine++;
        else if (cell !== 0) theirs++;
      }
      if (theirs === 0) total += WINDOW[mine];
      else if (mine === 0) total -= WINDOW[theirs];
    }
    return total;
  }

  /**
   * Value of the yard for `piece` to move, looking `depth` moves ahead (negamax with alpha-beta
   * cut-offs): a win sooner is higher, a loss later is higher, otherwise the yard's score.
   */
  negamax(piece: number, depth: number, alpha: number, beta: number): number {
    if (this.full()) {
      return 0;
    }
    // Win at once when possible: no need to look further.
    for (const column of ORDER) {
      if (this.winsWith(column, piece)) {
        return WIN + depth;
      }
    }
    if (depth === 0) {
      return this.score(piece);
    }
    let best = -Infinity;
    for (const column of ORDER) {
      if (!this.canPlay(column)) {
        continue;
      }
      this.play(column, piece);
      const value = -this.negamax(3 - piece, depth - 1, -beta, -alpha);
      this.undo(column);
      if (value > best) best = value;
      if (value > alpha) alpha = value;
      if (alpha >= beta) break;
    }
    return best;
  }

  full(): boolean {
    for (let column = 0; column < COLUMNS; column++) {
      if (this.heights[column] < ROWS) return false;
    }
    return true;
  }
}

/** The windows of four places along `dr`, `dc`, as four cells each. */
function windowsAlong(dr: number, dc: number): number[] {
  const cells: number[] = [];
  for (let row = 0; row + 3 * dr < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      const endColumn = column + 3 * dc;
      if (endColumn < 0 || endColumn >= COLUMNS) {
        continue;
      }
      for (let i = 0; i < 4; i++) cells.push((row + i * dr) * COLUMNS + column + i * dc);
    }
  }
  return cells;
}

/** Every window of four places a train could take (69), as four cells each, one after another. */
const WINDOWS = Int8Array.from([
  ...windowsAlong(0, 1),
  ...windowsAlong(1, 0),
  ...windowsAlong(1, 1),
  ...windowsAlong(1, -1),
]);

/** What a window of four is worth by how many coaches one side alone holds in it. */
const WINDOW: readonly number[] = [0, 1, 4, 20, 0];

/** Every move that keeps the best value looking `depth` moves ahead; the seed picks among them. */
export function bestMoves(state: GameState, depth: number): Move[] {
  const yard = new Yard(state);
  const piece = state.turn === 'X' ? 1 : 2;
  // Each move is searched only as far as it could tie the best so far: a worse one is cut off
  // early (its value then only bounds it from above), equal and better ones come back exact.
  let best = -Infinity;
  const moves = [...legalMoves(state)].sort(
    (a, b) => ORDER.indexOf(a.column) - ORDER.indexOf(b.column),
  );
  const scored = moves.map((move) => {
    yard.play(move.column, piece);
    const value = yard.wins(move.column)
      ? WIN + depth
      : -yard.negamax(3 - piece, depth - 1, -Infinity, -(best - 1));
    yard.undo(move.column);
    best = Math.max(best, value);
    return { move, value };
  });
  return scored
    .filter((entry) => entry.value === best)
    .map((entry) => entry.move)
    .sort((a, b) => a.column - b.column);
}

/** The tracks where a coach of the player to move (`rival` false) or of the rival makes a train. */
function winning(state: GameState, rival: boolean): Move[] {
  const yard = new Yard(state);
  const piece = (state.turn === 'X') !== rival ? 1 : 2;
  return legalMoves(state).filter(({ column }) => yard.winsWith(column, piece));
}

/** A seeded pick, the centre tracks likelier. */
const weighted = (moves: readonly Move[], random: Random): Move =>
  pickWeighted(moves, columnWeight, random);

/**
 * The Disc Drop opponent's move for the player to move, or null once the game is over.
 * - beginner: makes a train when it can, blocks the rival's one time in two, otherwise a loose
 *   pick, likelier near the centre;
 * - intermediate: looks four moves ahead, so it never misses a train to make or to stop;
 * - advanced: looks eight moves ahead, setting up threats of its own.
 * Among equally good moves the seed picks, so games vary and replay the same.
 */
export function chooseMove(state: GameState, { level, seed }: ComputerOptions): Move | null {
  const moves = legalMoves(state);
  if (moves.length === 0) {
    return null;
  }
  if (!LEVELS.includes(level)) {
    throw new Error(`Unknown level: ${String(level)}`);
  }
  const random = createRandom(turnSeed(seed, state.revision));
  if (level !== 'beginner') {
    return weighted(bestMoves(state, DEPTH[level]), random);
  }
  const win = winning(state, false);
  if (win.length > 0) {
    return weighted(win, random);
  }
  const block = winning(state, true);
  if (block.length > 0 && random() < 0.5) {
    return weighted(block, random);
  }
  return weighted(moves, random);
}
