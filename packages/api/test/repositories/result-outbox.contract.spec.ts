import { runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import type { GameResultRow } from '../../src/models';
import {
  MemoryResultOutbox,
  type ResultOutbox,
  SqliteGameRoomRepository,
  SqliteResultOutbox,
} from '../../src/repositories';

const row = (game: number): GameResultRow => ({
  id: `id-${game}`,
  gameId: 'dots',
  variant: '3',
  source: 'online',
  origin: `room-1#${game}`,
  users: ['u-ana', 'u-bo'],
  seat1: null,
  winner: null,
  moves: 12,
  finishedAt: 5,
});

/** Runs `check` on a fresh outbox of each kind: the memory one must behave like SQLite. */
const kinds: [string, (check: (outbox: ResultOutbox) => void) => Promise<void>][] = [
  [
    'memory',
    (check) => {
      check(new MemoryResultOutbox());
      return Promise.resolve();
    },
  ],
  [
    'sqlite',
    async (check) => {
      const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.newUniqueId());
      await runInDurableObject(stub, (_room, state) =>
        check(new SqliteResultOutbox(state.storage.sql)),
      );
    },
  ],
];

describe.each(kinds)('the %s result outbox', (_kind, withOutbox) => {
  it('keeps one entry per game, due at once, its row whole', async () => {
    await withOutbox((outbox) => {
      expect(outbox.nextDueAt()).toBeNull();
      outbox.add(row(1), 10);
      outbox.add({ ...row(1), id: 'another' }, 20);
      expect(outbox.due(10)).toEqual([{ row: row(1), queuedAt: 10, attempts: 0, dueAt: 10 }]);
      expect(outbox.nextDueAt()).toBe(10);
    });
  });

  it('defers a result until its time and gives the due ones oldest first', async () => {
    await withOutbox((outbox) => {
      outbox.add(row(1), 10);
      outbox.add(row(2), 20);
      outbox.defer('room-1#1', 1, 100);
      expect(outbox.due(50).map((entry) => entry.row.origin)).toEqual(['room-1#2']);
      expect(outbox.nextDueAt()).toBe(20);
      expect(outbox.due(100).map((entry) => entry.row.origin)).toEqual(['room-1#1', 'room-1#2']);
      expect(outbox.due(100)[0]).toMatchObject({ attempts: 1, dueAt: 100 });
      outbox.remove('room-1#2');
      outbox.remove('room-1#1');
      expect(outbox.nextDueAt()).toBeNull();
    });
  });
});

describe('the sqlite result outbox', () => {
  it('outlives the room’s game data: a room wiped (expired, closed) still owes its results', async () => {
    const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.newUniqueId());
    await runInDurableObject(stub, (_room, state) => {
      const outbox = new SqliteResultOutbox(state.storage.sql);
      outbox.add(row(1), 10);
      new SqliteGameRoomRepository(state.storage.sql).wipe();
      expect(outbox.nextDueAt()).toBe(10);
    });
  });
});
