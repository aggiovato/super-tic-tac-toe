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

/** Accounts in memory, for the services' tests: it behaves as the Postgres one (contract spec). */
export class MemoryAccountRepository implements AccountRepository {
  private readonly users = new Map<string, User>();
  private readonly sessions = new Map<string, NewSession>();
  private readonly passkeys = new Map<string, Passkey>();
  private readonly challenges = new Map<string, AuthChallenge>();
  private readonly links = new Map<string, EmailLink & { used: boolean }>();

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
    for (const [key, passkey] of this.passkeys) {
      if (passkey.userId === id) {
        this.passkeys.delete(key);
      }
    }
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
    const live = (session?.expiresAt ?? 0) > now ? session : undefined;
    const user = live ? this.users.get(live.userId) : undefined;
    return Promise.resolve(user && live ? { user, expiresAt: live.expiresAt } : null);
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

  markEmailVerified(userId: string, now: number): Promise<void> {
    const user = this.users.get(userId);
    if (user?.emailVerifiedAt === null) {
      this.users.set(userId, { ...user, emailVerifiedAt: now });
    }
    return Promise.resolve();
  }

  setAlias(userId: string, alias: string): Promise<AliasOutcome> {
    const key = aliasKey(alias);
    const holder = [...this.users.values()].find((user) => aliasKey(user.alias) === key);
    if (holder && holder.id !== userId) {
      return Promise.resolve('taken');
    }
    const user = this.users.get(userId);
    if (user) {
      this.users.set(userId, { ...user, alias });
    }
    return Promise.resolve('ok');
  }

  setAvatar(userId: string, avatar: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      this.users.set(userId, { ...user, avatar });
    }
    return Promise.resolve();
  }

  addPasskey(passkey: Passkey): Promise<void> {
    this.passkeys.set(passkey.id, passkey);
    return Promise.resolve();
  }

  passkeyById(id: string): Promise<Passkey | null> {
    return Promise.resolve(this.passkeys.get(id) ?? null);
  }

  usePasskey(id: string, counter: number, now: number): Promise<void> {
    const passkey = this.passkeys.get(id);
    if (passkey) {
      this.passkeys.set(id, { ...passkey, counter, lastUsedAt: now });
    }
    return Promise.resolve();
  }

  saveChallenge(challenge: AuthChallenge): Promise<void> {
    this.challenges.set(challenge.id, challenge);
    return Promise.resolve();
  }

  takeChallenge(id: string, now: number): Promise<AuthChallenge | null> {
    const challenge = this.challenges.get(id);
    this.challenges.delete(id);
    return Promise.resolve(challenge && challenge.expiresAt > now ? challenge : null);
  }

  saveEmailLink(link: EmailLink): Promise<void> {
    this.links.set(link.tokenHash, { ...link, email: emailKey(link.email), used: false });
    return Promise.resolve();
  }

  takeEmailLink(tokenHash: string, now: number): Promise<EmailLink | null> {
    const link = this.links.get(tokenHash);
    if (!link || link.used || link.expiresAt <= now) {
      return Promise.resolve(null);
    }
    this.links.set(tokenHash, { ...link, used: true });
    const { email, purpose, alias, expiresAt } = link;
    return Promise.resolve({ tokenHash, email, purpose, alias, expiresAt });
  }
}
