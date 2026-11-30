import { and, eq, gt, lte } from 'drizzle-orm';
import type { Database } from '../../db';
import { schema } from '../../db';
import { aliasKey, emailKey } from '../../domain/alias';
import type { CreateUserOutcome, NewSession, SessionUser, User } from '../../models';
import type { AccountRepository } from '../account.repository';

const { users, sessions } = schema;

type UserRow = typeof users.$inferSelect;

const toUser = (row: UserRow): User => ({
  id: row.id,
  alias: row.alias,
  email: row.email,
  createdAt: row.createdAt.getTime(),
});

/** A unique index refused the row (Postgres error 23505), whichever driver raised it. */
function isUniqueViolation(error: unknown): boolean {
  for (let cause = error; cause instanceof Object; cause = (cause as { cause?: unknown }).cause) {
    if ((cause as { code?: unknown }).code === '23505') {
      return true;
    }
  }
  return false;
}

/** Accounts in Postgres (Neon), through Drizzle. */
export class PostgresAccountRepository implements AccountRepository {
  constructor(private readonly db: Database) {}

  async createUser(user: User): Promise<CreateUserOutcome> {
    const taken = await this.taken(user);
    if (taken) {
      return taken;
    }
    try {
      await this.db.insert(users).values({
        id: user.id,
        alias: user.alias,
        aliasKey: aliasKey(user.alias),
        email: emailKey(user.email),
        createdAt: new Date(user.createdAt),
      });
      return 'created';
    } catch (error) {
      // Another request took the alias or the email between the check and the insert.
      if (isUniqueViolation(error)) {
        return (await this.taken(user)) ?? 'alias-taken';
      }
      throw error;
    }
  }

  async userById(id: string): Promise<User | null> {
    return this.oneUser(eq(users.id, id));
  }

  async userByEmail(email: string): Promise<User | null> {
    return this.oneUser(eq(users.email, emailKey(email)));
  }

  async userByAlias(alias: string): Promise<User | null> {
    return this.oneUser(eq(users.aliasKey, aliasKey(alias)));
  }

  async deleteUser(id: string): Promise<void> {
    // Sessions and passkeys go with it (cascade); results keep the game, without the user.
    await this.db.delete(users).where(eq(users.id, id));
  }

  async createSession(session: NewSession): Promise<void> {
    await this.db.insert(sessions).values({
      tokenHash: session.tokenHash,
      userId: session.userId,
      createdAt: new Date(session.createdAt),
      expiresAt: new Date(session.expiresAt),
    });
  }

  async sessionUser(tokenHash: string, now: number): Promise<SessionUser | null> {
    const [row] = await this.db
      .select({ user: users, expiresAt: sessions.expiresAt })
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, new Date(now))))
      .limit(1);
    return row ? { user: toUser(row.user), expiresAt: row.expiresAt.getTime() } : null;
  }

  async renewSession(tokenHash: string, expiresAt: number): Promise<void> {
    await this.db
      .update(sessions)
      .set({ expiresAt: new Date(expiresAt) })
      .where(eq(sessions.tokenHash, tokenHash));
  }

  async deleteSession(tokenHash: string): Promise<void> {
    await this.db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }

  async deleteExpiredSessions(now: number): Promise<number> {
    const gone = await this.db
      .delete(sessions)
      .where(lte(sessions.expiresAt, new Date(now)))
      .returning({ tokenHash: sessions.tokenHash });
    return gone.length;
  }

  private async oneUser(where: ReturnType<typeof eq>): Promise<User | null> {
    const [row] = await this.db.select().from(users).where(where).limit(1);
    return row ? toUser(row) : null;
  }

  /** Which of the user's unique values someone already has, if any. */
  private async taken(user: User): Promise<CreateUserOutcome | null> {
    if (await this.userByAlias(user.alias)) {
      return 'alias-taken';
    }
    return (await this.userByEmail(user.email)) ? 'email-taken' : null;
  }
}
