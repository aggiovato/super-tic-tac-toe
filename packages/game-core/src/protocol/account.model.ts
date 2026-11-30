/** Where the accounts' API lives under /api: signing up and in, and the signed-in account. */
export const AUTH_PATH = '/api/auth';
export const ME_PATH = '/api/me';

/** An alias's length, in characters; only letters a–z (any case), digits and `_`. */
export const ALIAS_MIN = 3;
export const ALIAS_MAX = 20;

/** The signed-in account as the API shows it to its owner. */
export interface Me {
  readonly id: string;
  readonly alias: string;
  readonly email: string;
  /** A link sent to the email was opened. */
  readonly emailVerified: boolean;
  readonly createdAt: number;
}

/** What an email link is asked for: signing in to an account, or creating one. */
export type LinkPurpose = 'sign-in' | 'sign-up';

/** The languages an email can be written in. */
export type MailLang = 'es' | 'en';

/** Why the accounts' API refused a request; the app says it in the player's language. */
export type AccountError =
  | 'invalid-alias'
  | 'invalid-email'
  | 'alias-taken'
  | 'email-taken'
  /** A challenge or link that is gone, used or expired. */
  | 'expired'
  /** A passkey this server does not know, or an answer that does not verify. */
  | 'passkey-refused'
  | 'too-many'
  /** The request did not come from one of the app's own pages. */
  | 'origin'
  /** No session, or it ended. */
  | 'signed-out'
  /** The database cannot be reached. */
  | 'unavailable';
