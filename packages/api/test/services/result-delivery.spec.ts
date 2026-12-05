import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameResultRow } from '../../src/models';
import { MemoryResultOutbox, MemoryResultRepository, ResultRejected } from '../../src/repositories';
import {
  FIRST_RETRY_MS,
  GIVE_UP_MS,
  MAX_RETRY_MS,
  ResultDelivery,
  retryDelay,
} from '../../src/services';

const row = (game: number): GameResultRow => ({
  id: `id-${game}`,
  gameId: 'classic',
  variant: '',
  source: 'online',
  origin: `room-1#${game}`,
  users: ['u-ana', null],
  seat1: 'guest',
  winner: 0,
  moves: 5,
  finishedAt: 1,
});

/**
 * The accounts' database as the room meets it: down while `down` is set; with `loseAnswers`, it
 * writes and then fails to answer (the write landed, the room never heard).
 */
class Database extends MemoryResultRepository {
  down = false;
  loseAnswers = false;

  override async record(result: GameResultRow): Promise<boolean> {
    if (this.down) {
      throw new Error('The database is away');
    }
    const fresh = await super.record(result);
    if (this.loseAnswers) {
      throw new Error('The answer was lost');
    }
    return fresh;
  }
}

describe('the delivery of a room’s verified results', () => {
  let now: number;
  let outbox: MemoryResultOutbox;
  let database: Database;
  let delivery: ResultDelivery;

  beforeEach(() => {
    now = 1_000;
    outbox = new MemoryResultOutbox();
    database = new Database();
    delivery = new ResultDelivery(outbox, () => now);
    // Failed writes are logged; the specs read what was kept instead.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('writes a queued result and leaves nothing waiting', async () => {
    delivery.queue(row(1));
    expect(delivery.nextDueAt()).toBe(now);
    expect(await delivery.deliver(database)).toEqual({ delivered: 1, deferred: 0, abandoned: [] });
    expect(await database.resultsOf('u-ana', 10)).toHaveLength(1);
    expect(delivery.nextDueAt()).toBeNull();
  });

  it('keeps a result the database could not take, and tries again later, longer each time', async () => {
    database.down = true;
    delivery.queue(row(1));
    expect(await delivery.deliver(database)).toMatchObject({ delivered: 0, deferred: 1 });
    expect(delivery.nextDueAt()).toBe(now + FIRST_RETRY_MS);
    // Not due yet: nothing is tried.
    expect(await delivery.deliver(database)).toMatchObject({ delivered: 0, deferred: 0 });

    now += FIRST_RETRY_MS;
    await delivery.deliver(database);
    expect(delivery.nextDueAt()).toBe(now + 2 * FIRST_RETRY_MS);

    database.down = false;
    now += 2 * FIRST_RETRY_MS;
    expect(await delivery.deliver(database)).toMatchObject({ delivered: 1, deferred: 0 });
    expect(await database.resultsOf('u-ana', 10)).toHaveLength(1);
    expect(delivery.nextDueAt()).toBeNull();
  });

  it('counts a game once when a write landed but its answer was lost', async () => {
    database.loseAnswers = true;
    delivery.queue(row(1));
    await delivery.deliver(database);
    expect(delivery.nextDueAt()).not.toBeNull();

    database.loseAnswers = false;
    now += FIRST_RETRY_MS;
    expect(await delivery.deliver(database)).toMatchObject({ delivered: 1 });
    expect(await database.resultsOf('u-ana', 10)).toHaveLength(1);
  });

  it('queues a game once, and delivers the others when one fails', async () => {
    delivery.queue(row(1));
    delivery.queue(row(1));
    delivery.queue(row(2));
    const flaky = new Database();
    const record = flaky.record.bind(flaky);
    vi.spyOn(flaky, 'record').mockImplementation((result) =>
      result.origin === 'room-1#1' ? Promise.reject(new Error('away')) : record(result),
    );
    expect(await delivery.deliver(flaky)).toMatchObject({ delivered: 1, deferred: 1 });
    expect((await flaky.resultsOf('u-ana', 10)).map((result) => result.origin)).toEqual([
      'room-1#2',
    ]);
  });

  it('gives a result up at once when the database refused it for good', async () => {
    const refusing = new Database();
    vi.spyOn(refusing, 'record').mockRejectedValue(new ResultRejected(new Error('check')));
    delivery.queue(row(1));
    const report = await delivery.deliver(refusing);
    expect(report.abandoned.map((result) => result.origin)).toEqual(['room-1#1']);
    expect(delivery.nextDueAt()).toBeNull();
  });

  it('gives a result up after a week of failures, and says which', async () => {
    database.down = true;
    delivery.queue(row(1));
    now += GIVE_UP_MS;
    const report = await delivery.deliver(database);
    expect(report.abandoned.map((result) => result.origin)).toEqual(['room-1#1']);
    expect(delivery.nextDueAt()).toBeNull();
  });

  it('waits 30 s, then twice as long each time, never more than an hour', () => {
    expect([1, 2, 3, 4].map(retryDelay)).toEqual([30_000, 60_000, 120_000, 240_000]);
    expect(retryDelay(30)).toBe(MAX_RETRY_MS);
  });
});
