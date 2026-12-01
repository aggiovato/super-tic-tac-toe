import type { GameStats } from '@protocol';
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

  async recordAll(results: readonly GameResultRow[]): Promise<number> {
    let added = 0;
    for (const result of results) {
      added += (await this.record(result)) ? 1 : 0;
    }
    return added;
  }

  resultsOf(userId: string, limit: number): Promise<GameResultRow[]> {
    return Promise.resolve(
      this.rows
        .filter((row) => row.users.includes(userId))
        .sort((a, b) => b.finishedAt - a.finishedAt)
        .slice(0, limit),
    );
  }

  statsOf(userId: string): Promise<Record<string, GameStats>> {
    const stats: Record<string, GameStats> = {};
    for (const row of this.rows.filter((candidate) => candidate.users.includes(userId))) {
      const side = row.users[0] === userId ? 0 : 1;
      const was = stats[row.gameId] ?? { played: 0, won: 0, lost: 0, drawn: 0, verified: 0 };
      stats[row.gameId] = {
        played: was.played + 1,
        won: was.won + (row.winner === side ? 1 : 0),
        lost: was.lost + (row.winner !== null && row.winner !== side ? 1 : 0),
        drawn: was.drawn + (row.winner === null ? 1 : 0),
        verified: was.verified + (row.source === 'online' ? 1 : 0),
      };
    }
    return Promise.resolve(stats);
  }
}
