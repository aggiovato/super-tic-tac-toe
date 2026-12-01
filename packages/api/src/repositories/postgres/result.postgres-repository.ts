import { desc, eq, or } from 'drizzle-orm';
import type { Database } from '../../db';
import { schema } from '../../db';
import type { GameResultRow } from '../../models';
import type { ResultRepository } from '../result.repository';

const { gameResults } = schema;

const toRow = (row: typeof gameResults.$inferSelect): GameResultRow => ({
  id: row.id,
  gameId: row.gameId,
  variant: row.variant,
  source: row.source as GameResultRow['source'],
  origin: row.origin,
  users: [row.user0, row.user1],
  seat1: row.seat1,
  winner: row.winner === 0 || row.winner === 1 ? row.winner : null,
  moves: row.moves,
  finishedAt: row.finishedAt.getTime(),
});

/** Results in Postgres (Neon): one row per finished game, unique by source and origin. */
export class PostgresResultRepository implements ResultRepository {
  constructor(private readonly db: Database) {}

  async record(result: GameResultRow): Promise<boolean> {
    const inserted = await this.db
      .insert(gameResults)
      .values({
        id: result.id,
        gameId: result.gameId,
        variant: result.variant,
        source: result.source,
        origin: result.origin,
        user0: result.users[0],
        user1: result.users[1],
        seat1: result.seat1,
        winner: result.winner,
        moves: result.moves,
        finishedAt: new Date(result.finishedAt),
      })
      .onConflictDoNothing({ target: [gameResults.source, gameResults.origin] })
      .returning({ id: gameResults.id });
    return inserted.length > 0;
  }

  async resultsOf(userId: string, limit: number): Promise<GameResultRow[]> {
    const rows = await this.db
      .select()
      .from(gameResults)
      .where(or(eq(gameResults.user0, userId), eq(gameResults.user1, userId)))
      .orderBy(desc(gameResults.finishedAt))
      .limit(limit);
    return rows.map(toRow);
  }
}
