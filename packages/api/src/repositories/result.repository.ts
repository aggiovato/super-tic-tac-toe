import type { GameResultRow } from '../models';

/**
 * Where finished games are kept for the accounts that played them: written once per source and
 * origin (a retried write is a no-op), never changed. Postgres in production, memory in tests.
 */
export interface ResultRepository {
  /** Stores a result unless one with its source and origin exists; true when it was new. */
  record(result: GameResultRow): Promise<boolean>;
  /** A user's results, newest first. */
  resultsOf(userId: string, limit: number): Promise<GameResultRow[]>;
}
