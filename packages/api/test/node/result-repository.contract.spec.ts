import { afterEach, describe, expect, it } from 'vitest';
import type { GameResultRow, User } from '../../src/models';
import type { AccountRepository } from '../../src/repositories/account.repository';
import { MemoryAccountRepository } from '../../src/repositories/memory/account.memory-repository';
import { MemoryResultRepository } from '../../src/repositories/memory/result.memory-repository';
import { PostgresAccountRepository } from '../../src/repositories/postgres/account.postgres-repository';
import { PostgresResultRepository } from '../../src/repositories/postgres/result.postgres-repository';
import type { ResultRepository } from '../../src/repositories/result.repository';
import { freshDatabase } from './pglite';

const user = (n: number, alias: string): User => ({
  id: `00000000-0000-4000-8000-00000000000${n}`,
  alias,
  email: `${alias.toLowerCase()}@example.com`,
  emailVerifiedAt: null,
  avatar: 'neutral',
  createdAt: 0,
});
const ana = user(1, 'Ana');
const bea = user(2, 'Bea');

const result = (n: number, patch: Partial<GameResultRow> = {}): GameResultRow => ({
  id: `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`,
  gameId: 'classic',
  variant: '',
  source: 'online',
  origin: `room#${n}`,
  users: [ana.id, bea.id],
  seat1: null,
  winner: 0,
  moves: 7,
  finishedAt: n * 1000,
  ...patch,
});

let close: (() => Promise<void>) | null = null;
afterEach(async () => {
  await close?.();
  close = null;
});

/** Each kind's results with the accounts they point at: memory must behave as Postgres. */
const kinds: [string, () => Promise<{ results: ResultRepository; accounts: AccountRepository }>][] =
  [
    [
      'memory',
      () =>
        Promise.resolve({
          results: new MemoryResultRepository(),
          accounts: new MemoryAccountRepository(),
        }),
    ],
    [
      'postgres',
      async () => {
        const database = await freshDatabase();
        close = database.close;
        return {
          results: new PostgresResultRepository(database.db),
          accounts: new PostgresAccountRepository(database.db),
        };
      },
    ],
  ];

describe.each(kinds)('the %s result repository', (kind, fresh) => {
  it('keeps a result once per source and origin, whoever writes it again', async () => {
    const { results, accounts } = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    expect(await results.record(result(1))).toBe(true);
    expect(await results.record({ ...result(1), id: '00000000-0000-4000-8000-000000000999' })).toBe(
      false,
    );
    // The same origin from a device's records is another result.
    expect(
      await results.record(
        result(2, {
          source: 'import',
          origin: 'room#1',
          users: [ana.id, null],
          seat1: 'computer:advanced',
        }),
      ),
    ).toBe(true);
    expect(await results.resultsOf(ana.id, 10)).toHaveLength(2);
  });

  it('lists a user’s results newest first, from either side', async () => {
    const { results, accounts } = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    await results.record(result(1));
    await results.record(result(3, { users: [bea.id, ana.id], winner: null }));
    await results.record(result(2, { users: [bea.id, null], seat1: 'guest' }));
    expect((await results.resultsOf(ana.id, 10)).map((row) => row.origin)).toEqual([
      'room#3',
      'room#1',
    ]);
    expect((await results.resultsOf(bea.id, 2)).map((row) => row.origin)).toEqual([
      'room#3',
      'room#2',
    ]);
    expect((await results.resultsOf(ana.id, 10))[0]).toEqual(
      result(3, { users: [bea.id, ana.id], winner: null }),
    );
  });

  it('counts a user’s games by game and how they ended for them, verified apart', async () => {
    const { results, accounts } = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    await results.record(result(1)); // Ana on side 0 wins.
    await results.record(result(2, { users: [bea.id, ana.id], winner: 0 })); // Ana loses.
    await results.record(result(3, { winner: null })); // A draw.
    await results.record(
      result(4, {
        gameId: 'dots',
        source: 'import',
        users: [ana.id, null],
        seat1: 'computer:beginner',
        winner: 0,
      }),
    );
    expect(await results.statsOf(ana.id)).toEqual({
      classic: { played: 3, won: 1, lost: 1, drawn: 1, verified: 3 },
      dots: { played: 1, won: 1, lost: 0, drawn: 0, verified: 0 },
    });
    expect(await results.statsOf(bea.id)).toEqual({
      classic: { played: 3, won: 1, lost: 1, drawn: 1, verified: 3 },
    });
  });

  it('records several results at once, counting only the new ones', async () => {
    const { results, accounts } = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    expect(await results.recordAll([])).toBe(0);
    expect(await results.recordAll([result(1), result(2)])).toBe(2);
    expect(await results.recordAll([result(2), result(3)])).toBe(1);
    expect(await results.resultsOf(ana.id, 10)).toHaveLength(3);
  });

  // Postgres alone: memory has no accounts to point at.
  it.runIf(kind === 'postgres')(
    'keeps a result naming an account deleted since, without it',
    async () => {
      const { results, accounts } = await fresh();
      await accounts.createUser(ana);
      await accounts.createUser(bea);
      await accounts.deleteUser(ana.id);
      expect(await results.record(result(1))).toBe(true);
      const [kept] = await results.resultsOf(bea.id, 10);
      expect(kept?.users).toEqual([null, bea.id]);
    },
  );
});
