/** A person with an account. Times are milliseconds since the epoch, as everywhere in the API. */
export interface User {
  readonly id: string;
  /** As the person typed it; unique without regard to case. */
  readonly alias: string;
  /** Lowercased. */
  readonly email: string;
  /** When a link sent to the email was opened; null until then. */
  readonly emailVerifiedAt: number | null;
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

/** A passkey registered to an account; its public key and id in base64url. */
export interface Passkey {
  readonly id: string;
  readonly userId: string;
  readonly publicKey: string;
  readonly counter: number;
  readonly transports: readonly string[];
  readonly createdAt: number;
  readonly lastUsedAt: number | null;
}

/** What a WebAuthn challenge was issued for: registering a passkey, or signing in with one. */
export type ChallengePurpose = 'register' | 'sign-in';

/** A WebAuthn challenge kept between its options and their answer, taken once. */
export interface AuthChallenge {
  readonly id: string;
  readonly challenge: string;
  readonly purpose: ChallengePurpose;
  /** A registration's account to be (its id is the passkey's user handle). */
  readonly userId: string | null;
  readonly alias: string | null;
  readonly email: string | null;
  readonly expiresAt: number;
}

/** What an email link does: sign an existing account in, or create one with the alias asked for. */
export type EmailLinkPurpose = 'sign-in' | 'sign-up';

/** A link sent by email, kept as the hash of its token and used once. */
export interface EmailLink {
  readonly tokenHash: string;
  readonly email: string;
  readonly purpose: EmailLinkPurpose;
  readonly alias: string | null;
  readonly expiresAt: number;
}

/** Changing an alias: done, or someone else has it. */
export type AliasOutcome = 'ok' | 'taken';
