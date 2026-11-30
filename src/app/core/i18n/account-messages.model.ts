import type { AccountError } from '@protocol';

/** The account's words: the sign-in ticket, the emailed link's page, the profile, the launcher's foot. */
export interface AccountMessages {
  readonly title: string;
  readonly close: string;
  /** The ticket's two tabs, and their list's name. */
  readonly modes: string;
  readonly signIn: string;
  readonly signUp: string;
  readonly alias: string;
  readonly aliasHint: string;
  readonly email: string;
  readonly withPasskey: string;
  readonly passkeyHint: string;
  readonly or: string;
  readonly sendLink: string;
  readonly linkSent: (email: string) => string;
  readonly resend: string;
  readonly resendIn: (seconds: number) => string;
  readonly create: string;
  readonly createHint: string;
  /** No passkey on this device, or it was cancelled: the link creates the account instead. */
  readonly noPasskey: string;
  readonly cancelled: string;
  readonly createByLink: string;
  readonly errors: Readonly<Record<AccountError, string>>;
  /** Opening an emailed link. */
  readonly opening: string;
  readonly home: string;
  /** The profile (/account). */
  readonly pass: string;
  readonly since: (monthYear: string) => string;
  readonly verified: string;
  readonly unverified: string;
  readonly statsSoon: string;
  readonly manage: string;
  readonly newAlias: string;
  readonly save: string;
  readonly saved: string;
  readonly signOut: string;
  readonly remove: string;
  readonly confirmRemove: (alias: string) => string;
  readonly removeForever: string;
  /** The launcher's foot for a guest, and the signed-in account's name for screen readers. */
  readonly invite: string;
  readonly yours: (alias: string) => string;
}
