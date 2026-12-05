import type { GameStats } from '@protocol';
import type { GameResultRow } from '../models';

/**
 * The store refused a result for good (an integrity rule): writing it again cannot succeed, so a
 * caller retrying writes gives it up at once.
 */
export class ResultRejected extends Error {
  constructor(cause: unknown) {
    super('The result was refused for good', { cause });
    this.name = 'ResultRejected';
  }
}

/**
 * Where finished games are kept for the accounts that played them: written once per source and
 * origin (a retried write is a no-op), never changed. Postgres in production, memory in tests.
 */
export interface ResultRepository {
  /**
   * Stores a result unless one with its source and origin exists; true when it was new. An account
   * it names that no longer exists is left out (as deleting an account does to its results); a
   * result refused for good throws `ResultRejected`.
   */
  record(result: GameResultRow): Promise<boolean>;
  /** Records several results; how many were new (the rest were already there). */
  recordAll(results: readonly GameResultRow[]): Promise<number>;
  /** A user's results, newest first. */
  resultsOf(userId: string, limit: number): Promise<GameResultRow[]>;
  /** A user's figures by game: played, won, lost, drawn and verified (online). */
  statsOf(userId: string): Promise<Record<string, GameStats>>;
}
