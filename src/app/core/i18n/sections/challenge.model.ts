/** The tactical challenge screen. */
export interface ChallengeMessages {
  readonly title: string;
  /** The picker's legend and each level's name. */
  readonly picker: string;
  readonly levels: { readonly easy: string; readonly medium: string; readonly hard: string };
  /** Appended to a solved challenge's name in the picker. */
  readonly solvedMark: string;
  readonly goal: string;
  readonly findKey: string;
  readonly defending: string;
  readonly finish: string;
  /** A wrong key move: where the defender would hold out (board and cell, 1–9). */
  readonly saved: (board: number, cell: number) => string;
  readonly missed: string;
  readonly solved: string;
  readonly retry: string;
  readonly next: string;
  readonly exit: string;
}
