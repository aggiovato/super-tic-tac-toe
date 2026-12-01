import { COMPUTER_LEVELS, isGameId } from '@catalog';
import {
  type AccountError,
  type ImportedGame,
  IMPORT_BATCH,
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

/** Who can sit on side 1 of an imported game: someone on the device, or the computer at a level. */
const SEAT1 = new Set(['local', ...COMPUTER_LEVELS.map((level) => `computer:${level}`)]);
/** No game kept on a device is older than the app (2025-01-01). */
const EARLIEST = Date.UTC(2025, 0, 1);

/** Whether `value` is a whole number from `min` to `max`. */
const isCount = (value: unknown, min: number, max: number): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;

/** Whether `value` is a game this app keeps, as a device sends it: anything else refuses the import. */
export function isImportedGame(value: unknown, now: number): value is ImportedGame {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const { recordId, gameId, variant, seat1, winner, moves, finishedAt } = value as Record<
    string,
    unknown
  >;
  const named = (text: unknown, pattern: RegExp) => typeof text === 'string' && pattern.test(text);
  return (
    named(recordId, /^[\w-]{1,64}$/) &&
    named(gameId, /^[\w-]+$/) &&
    isGameId(gameId) &&
    named(variant, /^[\w-]{0,16}$/) &&
    SEAT1.has(seat1 as string) &&
    (winner === 0 || winner === 1 || winner === null) &&
    isCount(moves, 0, 10_000) &&
    isCount(finishedAt, EARLIEST, now + 60_000)
  );
}

/** An account's season: its figures by game, and its latest games with their rivals named. */
export class StatsService {
  constructor(
    private readonly results: ResultRepository,
    private readonly accounts: AccountRepository,
  ) {}

  /**
   * Keeps a device's finished games for `userId`, unverified: each once (by its record id), the
   * device's player on side 0. A batch over `IMPORT_BATCH` or with a game that is not one refuses.
   */
  async importGames(
    userId: string,
    games: unknown,
    now = Date.now(),
  ): Promise<{ ok: true; imported: number } | { ok: false; error: AccountError }> {
    if (
      !Array.isArray(games) ||
      games.length > IMPORT_BATCH ||
      !games.every((game) => isImportedGame(game, now))
    ) {
      return { ok: false, error: 'invalid-import' };
    }
    const imported = await this.results.recordAll(
      games.map((game: ImportedGame) => ({
        id: crypto.randomUUID(),
        gameId: game.gameId,
        variant: game.variant,
        source: 'import' as const,
        origin: game.recordId,
        users: [userId, null] as const,
        seat1: game.seat1,
        winner: game.winner,
        moves: game.moves,
        finishedAt: game.finishedAt,
      })),
    );
    return { ok: true, imported };
  }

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
