/** Where the accounts' API lives under /api: signing up and in, and the signed-in account. */
export const AUTH_PATH = '/api/auth';
export const ME_PATH = '/api/me';

/** An alias's length, in characters; only letters a–z (any case), digits and `_`. */
export const ALIAS_MIN = 3;
export const ALIAS_MAX = 20;

/**
 * The avatars an account may wear: the neutral one by default, then the station's travellers. Each
 * is a picture in the app (`public/avatars/<id>.webp`; the neutral one is drawn, `neutral.svg`).
 */
export const AVATARS = [
  'neutral',
  'conductor',
  'station-master',
  'porter',
  'traveller',
  'inspector',
  'signal-keeper',
  'engine-driver',
  'night-owl',
  'cartographer',
  'sailor',
  'codebreaker',
  'codebreaker-2',
] as const;
export type AvatarId = (typeof AVATARS)[number];
export const DEFAULT_AVATAR: AvatarId = 'neutral';

/** The signed-in account as the API shows it to its owner. */
export interface Me {
  readonly id: string;
  readonly alias: string;
  readonly avatar: AvatarId;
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
  | 'invalid-avatar'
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

/** One game's figures for an account: its finished games and how they ended for it. */
export interface GameStats {
  readonly played: number;
  readonly won: number;
  readonly lost: number;
  readonly drawn: number;
  /** Of those, the games a room saw (online): verified. The rest came from a device. */
  readonly verified: number;
}

/** Who an account played in a result: another account, a guest, the computer, someone on its device. */
export type Rival =
  | { readonly kind: 'account'; readonly alias: string; readonly avatar: AvatarId }
  | { readonly kind: 'guest' }
  | { readonly kind: 'computer'; readonly level: string }
  | { readonly kind: 'local' };

/** A finished game as its account sees it. */
export interface PlayedGame {
  readonly gameId: string;
  readonly outcome: 'won' | 'lost' | 'drawn';
  readonly rival: Rival;
  readonly verified: boolean;
  readonly finishedAt: number;
}

/** An account's season: its figures by game, and its latest games (newest first). */
export interface AccountStats {
  readonly games: Readonly<Record<string, GameStats>>;
  readonly latest: readonly PlayedGame[];
}

/** Where the signed-in account's stats are read. */
export const STATS_PATH = '/api/me/stats';
