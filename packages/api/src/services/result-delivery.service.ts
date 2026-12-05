import { verifiedResultOf } from '../domain';
import type { FinishedGame, GameResultRow } from '../models';
import { logError } from '../observability';
import { ResultRejected, type ResultOutbox, type ResultRepository } from '../repositories';

/** The first retry's wait; each failure doubles it, up to `MAX_RETRY_MS`. */
export const FIRST_RETRY_MS = 30_000;
export const MAX_RETRY_MS = 60 * 60_000;
/** How long a result is tried before it is given up on (and logged). */
export const GIVE_UP_MS = 7 * 24 * 60 * 60_000;

/** The wait before the next try after `attempts` failures: 30 s, 1 min, 2 min… up to an hour. */
export const retryDelay = (attempts: number): number =>
  Math.min(FIRST_RETRY_MS * 2 ** Math.max(0, attempts - 1), MAX_RETRY_MS);

/** What one delivery round did. */
export interface DeliveryReport {
  /** Written to the database, or already there (a write whose answer was lost). */
  readonly delivered: number;
  /** Failed this time, to be tried again. */
  readonly deferred: number;
  /** Tried for too long: dropped, and logged by the caller. */
  readonly abandoned: readonly GameResultRow[];
}

/**
 * Delivers a room's verified results to the accounts' database through its outbox: a finished game
 * is queued in the room's own storage first, so a failed write (the database away, a lost answer)
 * is tried again later, by the room's alarm, with a growing wait, until it lands. The database
 * keeps one result per origin, so a write tried twice counts once.
 */
export class ResultDelivery {
  constructor(
    private readonly outbox: ResultOutbox,
    private readonly now: () => number = Date.now,
  ) {}

  /** Queues a finished game's result, due at once. */
  queue(row: GameResultRow): void {
    this.outbox.add(row, this.now());
  }

  /** Queues the verified result of a game finished in room `roomId`. */
  queueFinished(roomId: string, finished: FinishedGame): void {
    this.queue(verifiedResultOf(roomId, finished));
  }

  /** When the next delivery is due, for the room's alarm; null with nothing waiting. */
  nextDueAt(): number | null {
    return this.outbox.nextDueAt();
  }

  /**
   * Tries every result that is due, one after another; a failure waits for its next turn. Each
   * failure is logged (`result-write-failed`), and a result given up on too (`result-abandoned`,
   * with its row, so it can be written by hand): after a week of failures, or at once when the
   * store refused it for good (`ResultRejected`), as writing it again could not succeed.
   */
  async deliver(results: ResultRepository): Promise<DeliveryReport> {
    let delivered = 0;
    let deferred = 0;
    const abandoned: GameResultRow[] = [];
    for (const pending of this.outbox.due(this.now())) {
      try {
        await results.record(pending.row);
        this.outbox.remove(pending.row.origin);
        delivered++;
      } catch (error) {
        const now = this.now();
        const attempts = pending.attempts + 1;
        logError('result-write-failed', error, { origin: pending.row.origin, attempts });
        if (error instanceof ResultRejected || now - pending.queuedAt >= GIVE_UP_MS) {
          this.outbox.remove(pending.row.origin);
          abandoned.push(pending.row);
          logError('result-abandoned', undefined, { row: pending.row });
        } else {
          this.outbox.defer(pending.row.origin, attempts, now + retryDelay(attempts));
          deferred++;
        }
      }
    }
    return { delivered, deferred, abandoned };
  }
}
