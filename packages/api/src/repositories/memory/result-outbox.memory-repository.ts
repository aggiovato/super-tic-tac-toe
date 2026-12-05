import type { GameResultRow } from '../../models';
import type { PendingResult, ResultOutbox } from '../result-outbox.repository';

/** A result outbox in memory, for tests: it behaves as the SQLite one (contract spec). */
export class MemoryResultOutbox implements ResultOutbox {
  private readonly entries = new Map<string, PendingResult>();

  add(row: GameResultRow, now: number): void {
    if (!this.entries.has(row.origin)) {
      this.entries.set(row.origin, { row, queuedAt: now, attempts: 0, dueAt: now });
    }
  }

  due(now: number): PendingResult[] {
    return [...this.entries.values()]
      .filter((entry) => entry.dueAt <= now)
      .sort((a, b) => a.queuedAt - b.queuedAt);
  }

  nextDueAt(): number | null {
    const times = [...this.entries.values()].map((entry) => entry.dueAt);
    return times.length > 0 ? Math.min(...times) : null;
  }

  defer(origin: string, attempts: number, dueAt: number): void {
    const entry = this.entries.get(origin);
    if (entry) {
      this.entries.set(origin, { ...entry, attempts, dueAt });
    }
  }

  remove(origin: string): void {
    this.entries.delete(origin);
  }
}
