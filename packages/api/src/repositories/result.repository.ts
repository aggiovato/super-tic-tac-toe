import type { GameStats } from '@protocol';
import type { GameResultRow } from '../models';

/**
 * Where finished games are kept for the accounts that played them: written once per source and
 * origin (a retried write is a no-op), never changed. Postgres in production, memory in tests.
 */
export interface ResultRepository {
  /** Stores a result unless one with its source and origin exists; true when it was new. */
  record(result: GameResultRow): Promise<boolean>;
  /** Records several results; how many were new (the rest were already there). */
  recordAll(results: readonly GameResultRow[]): Promise<number>;
  /** A user's results, newest first. */
  resultsOf(userId: string, limit: number): Promise<GameResultRow[]>;
  /** A user's figures by game: played, won, lost, drawn and verified (online). */
  statsOf(userId: string): Promise<Record<string, GameStats>>;
}
