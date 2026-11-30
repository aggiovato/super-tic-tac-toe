import { aliasKey, emailKey } from '../../domain/alias';
import type { CreateUserOutcome, NewSession, SessionUser, User } from '../../models';
import type { AccountRepository } from '../account.repository';

/** Accounts in memory, for the services' tests: it behaves as the Postgres one (contract spec). */
export class MemoryAccountRepository implements AccountRepository {
  private readonly users = new Map<string, User>();
  private readonly sessions = new Map<string, NewSession>();

  createUser(user: User): Promise<CreateUserOutcome> {
    const stored = { ...user, email: emailKey(user.email) };
    const all = [...this.users.values()];
    if (all.some((other) => aliasKey(other.alias) === aliasKey(stored.alias))) {
      return Promise.resolve('alias-taken');
    }
    if (all.some((other) => other.email === stored.email)) {
      return Promise.resolve('email-taken');
    }
    this.users.set(stored.id, stored);
    return Promise.resolve('created');
  }

  userById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.get(id) ?? null);
  }

  userByEmail(email: string): Promise<User | null> {
    const key = emailKey(email);
    return Promise.resolve([...this.users.values()].find((user) => user.email === key) ?? null);
  }

  userByAlias(alias: string): Promise<User | null> {
    const key = aliasKey(alias);
    const found = [...this.users.values()].find((user) => aliasKey(user.alias) === key);
    return Promise.resolve(found ?? null);
  }

  deleteUser(id: string): Promise<void> {
    this.users.delete(id);
    for (const [hash, session] of this.sessions) {
      if (session.userId === id) {
        this.sessions.delete(hash);
      }
    }
    return Promise.resolve();
  }

  createSession(session: NewSession): Promise<void> {
    this.sessions.set(session.tokenHash, session);
    return Promise.resolve();
  }

  sessionUser(tokenHash: string, now: number): Promise<SessionUser | null> {
    const session = this.sessions.get(tokenHash);
    const user = session && session.expiresAt > now ? this.users.get(session.userId) : undefined;
    return Promise.resolve(user && session ? { user, expiresAt: session.expiresAt } : null);
  }

  renewSession(tokenHash: string, expiresAt: number): Promise<void> {
    const session = this.sessions.get(tokenHash);
    if (session) {
      this.sessions.set(tokenHash, { ...session, expiresAt });
    }
    return Promise.resolve();
  }

  deleteSession(tokenHash: string): Promise<void> {
    this.sessions.delete(tokenHash);
    return Promise.resolve();
  }

  deleteExpiredSessions(now: number): Promise<number> {
    let gone = 0;
    for (const [hash, session] of this.sessions) {
      if (session.expiresAt <= now) {
        this.sessions.delete(hash);
        gone++;
      }
    }
    return Promise.resolve(gone);
  }
}
