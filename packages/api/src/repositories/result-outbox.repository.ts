import type { GameResultRow } from '../models';

/** A verified result waiting to reach the accounts' database, and how its delivery has gone. */
export interface PendingResult {
  readonly row: GameResultRow;
  /** When it was queued: the age past which delivery gives up. */
  readonly queuedAt: number;
  /** Deliveries tried and failed so far. */
  readonly attempts: number;
  /** When the next delivery is due. */
  readonly dueAt: number;
}

/**
 * A room's outbox of verified results: each finished game an account played waits here, in the
 * room's own storage, until the accounts' database has it. One entry per origin (a game queued twice
 * stays one): it holds a room's verified results only, all of source `online`, so the origin alone
 * names each as the database's (source, origin) does. It outlives the room's game data: a room that expires or is closed keeps delivering.
 */
export interface ResultOutbox {
  /** Queues a result, due at once; a result already queued (same origin) is left as it is. */
  add(row: GameResultRow, now: number): void;
  /** The results due at `now`, oldest first. */
  due(now: number): PendingResult[];
  /** When the next result is due, or null with none waiting. */
  nextDueAt(): number | null;
  /** A delivery failed: tries again at `dueAt`. */
  defer(origin: string, attempts: number, dueAt: number): void;
  /** Done with a result: delivered, or given up on. */
  remove(origin: string): void;
}
