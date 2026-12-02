/** The Dots and Boxes screen. */
export interface DotsMessages {
  /** Flap word after the player and the arrow while the game goes on (five letters). */
  readonly flapTurn: string;
  readonly opening: string;
  /** A line that closed nothing; whose turn it is shows on the departure row and the turn tag. */
  readonly drew: (mover: string) => string;
  readonly closed: (mover: string, boxes: number) => string;
  readonly won: (winner: string, theirs: number, others: number) => string;
  readonly drawn: string;
  readonly rejected: (reason: 'game-over' | 'invalid-coordinates' | 'line-taken') => string;
  readonly status: {
    readonly turn: (next: string) => string;
    readonly won: (winner: string) => string;
    readonly drawn: string;
  };
  /** The boxes each player holds in the game on the board, for screen readers. */
  readonly tallyStatus: (x: number, o: number) => string;
  readonly board: string;
  /** A line's accessible name: rows and columns of dots counted from 1. */
  readonly line: (orientation: 'h' | 'v', row: number, col: number, owner: string | null) => string;
  readonly size: string;
  readonly sizeName: (boxes: number) => string;
  readonly confirmSize: string;
  readonly howToPlay: {
    readonly title: string;
    readonly intro: string;
    readonly draw: string;
    readonly close: string;
    readonly careful: string;
    readonly win: string;
  };
}
