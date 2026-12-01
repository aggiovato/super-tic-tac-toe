import type {
  AliasOutcome,
  AuthChallenge,
  CreateUserOutcome,
  EmailLink,
  NewSession,
  Passkey,
  SessionUser,
  User,
} from '../models';

/**
 * Where accounts are kept: users (unique by alias, without regard to case, and by email) and their
 * sessions (by the hash of the cookie's token). Postgres in production (Neon), memory for the
 * services' tests; both pass the same contract spec. `now` is passed in so services own the clock.
 */
export interface AccountRepository {
  /** Stores a user unless the alias or the email is taken. */
  createUser(user: User): Promise<CreateUserOutcome>;
  userById(id: string): Promise<User | null>;
  userByEmail(email: string): Promise<User | null>;
  userByAlias(alias: string): Promise<User | null>;
  /** Removes a user with their sessions and passkeys; their results stay, without a user. */
  deleteUser(id: string): Promise<void>;
  createSession(session: NewSession): Promise<void>;
  /** The session's user while it has not expired at `now`; null otherwise. */
  sessionUser(tokenHash: string, now: number): Promise<SessionUser | null>;
  renewSession(tokenHash: string, expiresAt: number): Promise<void>;
  deleteSession(tokenHash: string): Promise<void>;
  /** Deletes the sessions expired at `now`; how many went. */
  deleteExpiredSessions(now: number): Promise<number>;
  markEmailVerified(userId: string, now: number): Promise<void>;
  /** Gives a user another alias unless someone else has it (the same one, recased, is theirs). */
  setAlias(userId: string, alias: string): Promise<AliasOutcome>;
  setAvatar(userId: string, avatar: string): Promise<void>;
  addPasskey(passkey: Passkey): Promise<void>;
  passkeyById(id: string): Promise<Passkey | null>;
  /** Records a sign-in with a passkey: its authenticator's new counter and when. */
  usePasskey(id: string, counter: number, now: number): Promise<void>;
  saveChallenge(challenge: AuthChallenge): Promise<void>;
  /** Removes and returns a challenge still valid at `now`; null if gone, taken or expired. */
  takeChallenge(id: string, now: number): Promise<AuthChallenge | null>;
  saveEmailLink(link: EmailLink): Promise<void>;
  /** Uses a link once: returns it if it was unused and valid at `now`, null otherwise. */
  takeEmailLink(tokenHash: string, now: number): Promise<EmailLink | null>;
}
