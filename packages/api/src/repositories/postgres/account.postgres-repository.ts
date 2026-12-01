import { and, eq, gt, isNull, lte, ne } from 'drizzle-orm';
import type { Database } from '../../db';
import { schema } from '../../db';
import { aliasKey, emailKey } from '../../domain/alias';
import type {
  AliasOutcome,
  AuthChallenge,
  CreateUserOutcome,
  EmailLink,
  NewSession,
  Passkey,
  SessionUser,
  User,
} from '../../models';
import type { AccountRepository } from '../account.repository';

const { users, sessions, passkeys, authChallenges, emailLinks } = schema;

type UserRow = typeof users.$inferSelect;

const time = (date: Date | null): number | null => date?.getTime() ?? null;

const toUser = (row: UserRow): User => ({
  id: row.id,
  alias: row.alias,
  email: row.email,
  emailVerifiedAt: time(row.emailVerifiedAt),
  avatar: row.avatar,
  createdAt: row.createdAt.getTime(),
});

const toPasskey = (row: typeof passkeys.$inferSelect): Passkey => ({
  id: row.id,
  userId: row.userId,
  publicKey: row.publicKey,
  counter: row.counter,
  transports: row.transports ? row.transports.split(',') : [],
  createdAt: row.createdAt.getTime(),
  lastUsedAt: time(row.lastUsedAt),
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
        emailVerifiedAt: user.emailVerifiedAt === null ? null : new Date(user.emailVerifiedAt),
        avatar: user.avatar,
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

  async markEmailVerified(userId: string, now: number): Promise<void> {
    await this.db
      .update(users)
      .set({ emailVerifiedAt: new Date(now) })
      .where(and(eq(users.id, userId), isNull(users.emailVerifiedAt)));
  }

  async setAlias(userId: string, alias: string): Promise<AliasOutcome> {
    const key = aliasKey(alias);
    const [holder] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.aliasKey, key), ne(users.id, userId)))
      .limit(1);
    if (holder) {
      return 'taken';
    }
    try {
      await this.db.update(users).set({ alias, aliasKey: key }).where(eq(users.id, userId));
      return 'ok';
    } catch (error) {
      if (isUniqueViolation(error)) {
        return 'taken';
      }
      throw error;
    }
  }

  async setAvatar(userId: string, avatar: string): Promise<void> {
    await this.db.update(users).set({ avatar }).where(eq(users.id, userId));
  }

  async addPasskey(passkey: Passkey): Promise<void> {
    await this.db.insert(passkeys).values({
      id: passkey.id,
      userId: passkey.userId,
      publicKey: passkey.publicKey,
      counter: passkey.counter,
      transports: passkey.transports.join(','),
      createdAt: new Date(passkey.createdAt),
      lastUsedAt: passkey.lastUsedAt === null ? null : new Date(passkey.lastUsedAt),
    });
  }

  async passkeyById(id: string): Promise<Passkey | null> {
    const [row] = await this.db.select().from(passkeys).where(eq(passkeys.id, id)).limit(1);
    return row ? toPasskey(row) : null;
  }

  async usePasskey(id: string, counter: number, now: number): Promise<void> {
    await this.db
      .update(passkeys)
      .set({ counter, lastUsedAt: new Date(now) })
      .where(eq(passkeys.id, id));
  }

  async saveChallenge(challenge: AuthChallenge): Promise<void> {
    await this.db.insert(authChallenges).values({
      ...challenge,
      expiresAt: new Date(challenge.expiresAt),
    });
  }

  async takeChallenge(id: string, now: number): Promise<AuthChallenge | null> {
    const [row] = await this.db.delete(authChallenges).where(eq(authChallenges.id, id)).returning();
    if (!row || row.expiresAt.getTime() <= now) {
      return null;
    }
    return {
      ...row,
      purpose: row.purpose as AuthChallenge['purpose'],
      expiresAt: row.expiresAt.getTime(),
    };
  }

  async saveEmailLink(link: EmailLink): Promise<void> {
    await this.db.insert(emailLinks).values({
      ...link,
      email: emailKey(link.email),
      expiresAt: new Date(link.expiresAt),
    });
  }

  async takeEmailLink(tokenHash: string, now: number): Promise<EmailLink | null> {
    // One statement, so two clicks on the same link cannot both take it.
    const [row] = await this.db
      .update(emailLinks)
      .set({ usedAt: new Date(now) })
      .where(
        and(
          eq(emailLinks.tokenHash, tokenHash),
          isNull(emailLinks.usedAt),
          gt(emailLinks.expiresAt, new Date(now)),
        ),
      )
      .returning();
    return row
      ? {
          tokenHash: row.tokenHash,
          email: row.email,
          purpose: row.purpose as EmailLink['purpose'],
          alias: row.alias,
          expiresAt: row.expiresAt.getTime(),
        }
      : null;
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
