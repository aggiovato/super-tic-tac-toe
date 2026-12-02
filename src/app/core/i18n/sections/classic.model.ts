/** The classic tic tac toe screen. */
export interface ClassicMessages {
  /** Flap word after the player and the arrow while the game goes on (five letters). */
  readonly flapTurn: string;
  readonly opening: string;
  /** The last move; whose turn it is shows on the departure row and the turn tag. */
  readonly played: (mover: string, cell: number) => string;
  readonly won: (winner: string) => string;
  readonly drawn: string;
  readonly rejected: (reason: 'game-over' | 'invalid-coordinates' | 'cell-occupied') => string;
  readonly status: {
    readonly turn: (next: string) => string;
    readonly won: (winner: string) => string;
    readonly drawn: string;
  };
  readonly board: string;
  readonly cell: (cell: number, mark: string | null) => string;
}
