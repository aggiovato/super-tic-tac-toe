import type { ComputerLevel, GameId } from '@catalog';

/** Where the series of the last game stands: no move yet, a game going on, or the last one over. */
export type TripStatus = 'new' | 'playing' | 'over';

/** Nothing played on this device yet: the first trip boards the main game. */
export interface FirstTrip {
  readonly kind: 'first';
  readonly gameId: GameId;
}

/** The last game played on this device, to resume where it stands. */
export interface ResumeTrip {
  readonly kind: 'resume';
  readonly gameId: GameId;
  /** The computer's level when side 1 is the computer; null for two people on this device. */
  readonly computer: ComputerLevel | null;
  /** The series' score by participant, and its draws. */
  readonly wins: readonly [number, number];
  readonly draws: number;
  readonly status: TripStatus;
}

/** What the launcher's ticket offers first. */
export type Trip = FirstTrip | ResumeTrip;
