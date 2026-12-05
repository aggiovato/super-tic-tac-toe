import type { GameResultRow } from '../../models';
import type { PendingResult, ResultOutbox } from '../result-outbox.repository';

// Its own table, never dropped with the room's game data (`wipe`): a room that expires or is
// closed still delivers what it owes.
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS pending_results (
    origin TEXT PRIMARY KEY,
    row TEXT NOT NULL,
    queued_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    due_at INTEGER NOT NULL
  );
`;

// A type, not an interface: SqlStorage's rows need the index signature an interface lacks.
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions
type Row = { row: string; queued_at: number; attempts: number; due_at: number };

const pendingOf = (row: Row): PendingResult => ({
  row: JSON.parse(row.row) as GameResultRow,
  queuedAt: row.queued_at,
  attempts: row.attempts,
  dueAt: row.due_at,
});

/** A room's result outbox in its Durable Object's own SQLite database. */
export class SqliteResultOutbox implements ResultOutbox {
  constructor(private readonly sql: SqlStorage) {
    this.sql.exec(SCHEMA);
  }

  add(row: GameResultRow, now: number): void {
    this.sql.exec(
      'INSERT INTO pending_results (origin, row, queued_at, due_at) VALUES (?, ?, ?, ?) ON CONFLICT (origin) DO NOTHING',
      row.origin,
      JSON.stringify(row),
      now,
      now,
    );
  }

  due(now: number): PendingResult[] {
    return this.sql
      .exec<Row>(
        'SELECT row, queued_at, attempts, due_at FROM pending_results WHERE due_at <= ? ORDER BY queued_at',
        now,
      )
      .toArray()
      .map(pendingOf);
  }

  nextDueAt(): number | null {
    const [row] = this.sql
      .exec<{ next: number | null }>('SELECT MIN(due_at) AS next FROM pending_results')
      .toArray();
    return row?.next ?? null;
  }

  defer(origin: string, attempts: number, dueAt: number): void {
    this.sql.exec(
      'UPDATE pending_results SET attempts = ?, due_at = ? WHERE origin = ?',
      attempts,
      dueAt,
      origin,
    );
  }

  remove(origin: string): void {
    this.sql.exec('DELETE FROM pending_results WHERE origin = ?', origin);
  }
}
