import {
  type AccountStats,
  type AvatarId,
  DEFAULT_AVATAR,
  isAvatar,
  type PlayedGame,
  type Rival,
} from '@protocol';
import type { GameResultRow, User } from '../models';
import type { AccountRepository } from '../repositories/account.repository';
import type { ResultRepository } from '../repositories/result.repository';

/** How many of an account's latest games its stats bring. */
export const LATEST_GAMES = 12;

/**
 * Who `userId` played in `row`: the other side's account (its alias and avatar, while it exists),
 * or what played it without one (`seat1`: the computer at a level, a guest, someone on this device).
 */
function rivalOf(row: GameResultRow, side: 0 | 1, users: ReadonlyMap<string, User>): Rival {
  const other = side === 0 ? 1 : 0;
  const account = row.users[other] ? users.get(row.users[other]) : undefined;
  if (account) {
    const avatar: AvatarId = isAvatar(account.avatar) ? account.avatar : DEFAULT_AVATAR;
    return { kind: 'account', alias: account.alias, avatar };
  }
  const label = other === 1 ? row.seat1 : null;
  if (label?.startsWith('computer:')) {
    return { kind: 'computer', level: label.slice('computer:'.length) };
  }
  return label === 'local' ? { kind: 'local' } : { kind: 'guest' };
}

/** A finished game as `userId` saw it: how it ended for them, and against whom. */
export function playedGameOf(
  row: GameResultRow,
  userId: string,
  users: ReadonlyMap<string, User>,
): PlayedGame {
  const side = row.users[0] === userId ? 0 : 1;
  return {
    gameId: row.gameId,
    outcome: row.winner === null ? 'drawn' : row.winner === side ? 'won' : 'lost',
    rival: rivalOf(row, side, users),
    verified: row.source === 'online',
    finishedAt: row.finishedAt,
  };
}

/** An account's season: its figures by game, and its latest games with their rivals named. */
export class StatsService {
  constructor(
    private readonly results: ResultRepository,
    private readonly accounts: AccountRepository,
  ) {}

  async statsOf(userId: string): Promise<AccountStats> {
    const [games, rows] = await Promise.all([
      this.results.statsOf(userId),
      this.results.resultsOf(userId, LATEST_GAMES),
    ]);
    const others = new Set(
      rows.flatMap((row) => row.users).filter((id): id is string => !!id && id !== userId),
    );
    const found = await Promise.all([...others].map((id) => this.accounts.userById(id)));
    const users = new Map(
      found.filter((user): user is User => user !== null).map((user) => [user.id, user]),
    );
    return { games, latest: rows.map((row) => playedGameOf(row, userId, users)) };
  }
}
