/** The Disc Drop screen: a yard of seven tracks where coaches roll down and make trains. */
export interface DropMessages {
  /** Flap word after the player and the arrow while the game goes on (five letters). */
  readonly flapTurn: string;
  readonly opening: string;
  /** The last move; whose turn it is shows on the departure row and the turn tag. */
  readonly dropped: (mover: string, track: number) => string;
  readonly won: (winner: string) => string;
  readonly drawn: string;
  readonly rejected: (reason: 'game-over' | 'invalid-coordinates' | 'column-full') => string;
  readonly status: {
    readonly turn: (next: string) => string;
    readonly won: (winner: string) => string;
    readonly drawn: string;
  };
  readonly board: string;
  /** A track's accessible name: its number, how many coaches it holds, and whether it is full. */
  readonly track: (track: number, coaches: number, full: boolean) => string;
  readonly howToPlay: {
    readonly title: string;
    readonly intro: string;
    readonly drop: string;
    readonly train: string;
    readonly block: string;
    readonly win: string;
  };
}
