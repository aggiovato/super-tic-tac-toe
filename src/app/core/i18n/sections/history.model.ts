/** The history of a game: results against the computer by level and the latest games. */
export interface HistoryMessages {
  readonly open: string;
  readonly title: (game: string) => string;
  readonly back: string;
  /** The two parts of the history, as tabs on phones. */
  readonly sections: string;
  readonly results: string;
  readonly byLevel: string;
  readonly level: string;
  readonly wins: string;
  readonly draws: string;
  readonly losses: string;
  readonly humans: (count: number) => string;
  readonly recent: string;
  readonly empty: (game: string) => string;
  readonly won: string;
  readonly lost: string;
  readonly draw: string;
  readonly winner: (name: string) => string;
  readonly moves: (count: number) => string;
  /** A board size's name, from its variant ('3' → 3×3). */
  readonly board: (variant: string) => string;
  /** Spoken form of the totals on the ticket's flaps. */
  readonly totals: (wins: number, draws: number, losses: number) => string;
  /** One letter each for the flaps: a win, a draw and a loss against the computer. */
  readonly flapResult: { readonly won: string; readonly drawn: string; readonly lost: string };
  readonly strip: (count: number) => string;
  readonly playFirst: string;
  readonly error: string;
  readonly onlineNote: string;
  readonly form: string;
  readonly formHint: string;
  readonly formRow: (name: string, wins: number, draws: number, losses: number) => string;
  readonly length: string;
  readonly lengthLabel: (count: number, least: number, most: number) => string;
  readonly legend: {
    readonly won: string;
    readonly drawn: string;
    readonly lost: string;
    readonly people: string;
  };
}
