import { describe, expect, it } from 'vitest';
import type { GameResultRow, User } from '../../src/models';
import { MemoryAccountRepository, MemoryResultRepository } from '../../src/repositories';
import { StatsService } from '../../src/services/stats.service';

const user = (id: string, alias: string, avatar = 'neutral'): User => ({
  id,
  alias,
  email: `${alias.toLowerCase()}@example.com`,
  emailVerifiedAt: null,
  avatar,
  createdAt: 0,
});

const row = (n: number, patch: Partial<GameResultRow>): GameResultRow => ({
  id: `r${n}`,
  gameId: 'classic',
  variant: '',
  source: 'online',
  origin: `room#${n}`,
  users: ['u-ana', null],
  seat1: 'guest',
  winner: 0,
  moves: 5,
  finishedAt: n,
  ...patch,
});

async function season() {
  const accounts = new MemoryAccountRepository();
  const results = new MemoryResultRepository();
  await accounts.createUser(user('u-ana', 'Ana'));
  await accounts.createUser(user('u-leo', 'Leo', 'sailor'));
  return { accounts, results, stats: new StatsService(results, accounts) };
}

describe('an account’s season', () => {
  it('names each rival: an account by alias and avatar, a guest, the computer, someone here', async () => {
    const { results, stats } = await season();
    await results.record(row(1, { users: ['u-leo', 'u-ana'], winner: 0 }));
    await results.record(row(2, {}));
    await results.record(row(3, { source: 'import', seat1: 'computer:advanced', winner: null }));
    await results.record(row(4, { source: 'import', seat1: 'local', winner: 1 }));
    const { latest } = await stats.statsOf('u-ana');
    expect(latest.map((game) => [game.outcome, game.rival, game.verified])).toEqual([
      ['lost', { kind: 'local' }, false],
      ['drawn', { kind: 'computer', level: 'advanced' }, false],
      ['won', { kind: 'guest' }, true],
      ['lost', { kind: 'account', alias: 'Leo', avatar: 'sailor' }, true],
    ]);
  });

  it('counts by game, and names a deleted rival as a guest', async () => {
    const { results, accounts, stats } = await season();
    await results.record(row(1, { users: ['u-ana', 'u-leo'], seat1: null }));
    await accounts.deleteUser('u-leo');
    const season2 = await stats.statsOf('u-ana');
    expect(season2.games).toEqual({
      classic: { played: 1, won: 1, lost: 0, drawn: 0, verified: 1 },
    });
    expect(season2.latest[0]?.rival).toEqual({ kind: 'guest' });
  });

  describe('importing a device’s games', () => {
    const NOW = Date.UTC(2026, 11, 1);
    const game = (n: number, patch: Record<string, unknown> = {}) => ({
      recordId: `rec-${n}`,
      gameId: 'dots',
      variant: '3',
      seat1: 'computer:beginner',
      winner: 0,
      moves: 12,
      finishedAt: NOW - n,
      ...patch,
    });

    it('keeps each game once, unverified, the device’s player on side 0', async () => {
      const { results, stats } = await season();
      expect(
        await stats.importGames('u-ana', [game(1), game(2, { seat1: 'local', winner: null })], NOW),
      ).toEqual({
        ok: true,
        imported: 2,
      });
      expect(await stats.importGames('u-ana', [game(1), game(3)], NOW)).toEqual({
        ok: true,
        imported: 1,
      });
      const rows = await results.resultsOf('u-ana', 10);
      expect(rows.map((row) => [row.source, row.origin, row.users, row.seat1])).toEqual([
        ['import', 'rec-1', ['u-ana', null], 'computer:beginner'],
        ['import', 'rec-2', ['u-ana', null], 'local'],
        ['import', 'rec-3', ['u-ana', null], 'computer:beginner'],
      ]);
    });

    it.each([
      ['an unknown game', { gameId: 'chess' }],
      ['a remote rival', { seat1: 'guest' }],
      ['an unknown level', { seat1: 'computer:god' }],
      ['a winner that is not a side', { winner: 2 }],
      ['a game from the future', { finishedAt: NOW + 3_600_000 }],
      ['a bad record id', { recordId: 'a b' }],
    ])('refuses the whole batch with %s', async (_name, patch) => {
      const { results, stats } = await season();
      expect(await stats.importGames('u-ana', [game(1), game(2, patch)], NOW)).toEqual({
        ok: false,
        error: 'invalid-import',
      });
      expect(await results.resultsOf('u-ana', 10)).toEqual([]);
    });

    it('refuses a batch that is too long or not a list', async () => {
      const { stats } = await season();
      const many = Array.from({ length: 201 }, (_, n) => game(n));
      expect((await stats.importGames('u-ana', many, NOW)).ok).toBe(false);
      expect((await stats.importGames('u-ana', { games: [] }, NOW)).ok).toBe(false);
    });
  });
});
