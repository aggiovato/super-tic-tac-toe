/** The games' catalogue (/games): every game as a ticket, and the way to it from the launcher. */
export interface CatalogueMessages {
  readonly title: string;
  /** The launcher's floating button. */
  readonly open: string;
  readonly back: string;
  /** How long a game lasts, and how hard it is to learn (for screen readers too). */
  readonly minutes: (minutes: number) => string;
  readonly difficulty: (level: number) => string;
  /** The player's record against the computer on this device. */
  readonly record: (won: number, lost: number) => string;
  readonly unplayed: string;
  /** A game with one under way on this device. */
  readonly playing: string;
  /** A card's full name for screen readers. */
  readonly cardLabel: (game: string, minutes: string, difficulty: string, record: string) => string;
}
