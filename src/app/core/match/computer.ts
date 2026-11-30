import type { ComputerRequest } from './match.model';

/**
 * The computer player of a game. `reply` resolves with a move for the player to move, or null to
 * pass (the game is over, or a challenge it no longer defends), and rejects when the opponent
 * fails; `cancel` drops the request in flight, which then resolves null. Callers only act on the
 * reply to their latest request.
 */
export abstract class ComputerPlayer<M = unknown> {
  abstract reply(request: ComputerRequest<M>): Promise<M | null>;
  abstract cancel(): void;
}

/**
 * How long the computer takes before its move shows, in ms: at least `min`, at most `max`, a
 * different time each turn, so it plays at a person's pace rather than at once. The tic tac toe
 * family is brisk; the slower games (boxes, ships, codes) take their time.
 */
export interface ComputerPace {
  readonly min: number;
  readonly max: number;
}

/** A turn's thinking time within `pace`. */
export const thinkingTime = (pace: ComputerPace, random: () => number = Math.random): number =>
  Math.round(pace.min + random() * (pace.max - pace.min));
