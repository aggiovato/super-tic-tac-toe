import type { GameResultRow } from '../../models';
import type { ResultRepository } from '../result.repository';

/** Results in memory, for tests: it behaves as the Postgres one (contract spec). */
export class MemoryResultRepository implements ResultRepository {
  private readonly rows: GameResultRow[] = [];

  record(result: GameResultRow): Promise<boolean> {
    const known = this.rows.some(
      (row) => row.source === result.source && row.origin === result.origin,
    );
    if (!known) {
      this.rows.push(result);
    }
    return Promise.resolve(!known);
  }

  resultsOf(userId: string, limit: number): Promise<GameResultRow[]> {
    return Promise.resolve(
      this.rows
        .filter((row) => row.users.includes(userId))
        .sort((a, b) => b.finishedAt - a.finishedAt)
        .slice(0, limit),
    );
  }
}
