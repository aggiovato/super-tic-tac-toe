/** A person with an account. Times are milliseconds since the epoch, as everywhere in the API. */
export interface User {
  readonly id: string;
  /** As the person typed it; unique without regard to case. */
  readonly alias: string;
  /** Lowercased. */
  readonly email: string;
  readonly createdAt: number;
}

/** What a new session stores: the hash of the token in the cookie, never the token. */
export interface NewSession {
  readonly tokenHash: string;
  readonly userId: string;
  readonly createdAt: number;
  readonly expiresAt: number;
}

/** A live session and whose it is. */
export interface SessionUser {
  readonly user: User;
  readonly expiresAt: number;
}

/** Creating a user: done, or the alias or the email already belongs to someone. */
export type CreateUserOutcome = 'created' | 'alias-taken' | 'email-taken';
