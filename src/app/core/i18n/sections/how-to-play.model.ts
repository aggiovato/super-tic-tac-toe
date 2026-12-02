/** The how-to-play ticket: four rules, each beside a small board drawing, and a closing tip. */
export interface HowToPlayMessages {
  readonly title: string;
  readonly intro: string;
  /** Winning one small board, and a full board with no line. */
  readonly board: string;
  /** The cell you play sends the opponent to the board in that same position. */
  readonly destination: string;
  /** Where you may play: the board in Apricot, or any open one when sent to a closed board. */
  readonly target: string;
  /** Winning the game: three boards in a line. */
  readonly win: string;
  /** The flap row says whose turn it is and where. */
  readonly guide: string;
  /** A link to the tactical challenges. */
  readonly practise: string;
  readonly play: string;
  readonly skip: string;
}
