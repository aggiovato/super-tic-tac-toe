import type { AccountError, AvatarId } from '@protocol';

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
  /** Back to the screen the pass was opened from. */
  readonly back: string;
  /** The profile (/account). */
  readonly pass: string;
  readonly since: (monthYear: string) => string;
  /** The account's card, under the mouse on its avatar. */
  readonly card: {
    readonly totals: (played: number, won: number, online: number) => string;
    /** This game's figures, in the game being played. */
    readonly inGame: (game: string, played: number, won: number) => string;
    readonly loading: string;
    readonly open: string;
    readonly guest: string;
    readonly guestNote: string;
    readonly signIn: string;
  };
  readonly verified: string;
  readonly unverified: string;
  readonly statsSoon: string;
  /** The photo on the pass opens the avatar larger. */
  readonly seeAvatar: string;
  /** Importing this device's finished games into the account. */
  readonly importing: {
    /** How many games this device keeps that were played without an account. */
    readonly pending: (count: number) => string;
    readonly action: string;
    readonly busy: string;
    readonly done: (count: number) => string;
    readonly failed: string;
  };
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
  /** The pass's photo: the avatar the account wears, and the gallery to choose another. */
  readonly avatar: string;
  readonly changeAvatar: string;
  readonly pickAvatar: string;
  /** Each avatar's name, its picture's alternative text. */
  readonly avatars: Readonly<Record<AvatarId, string>>;
  /** The season on the pass: totals, figures by game and the latest games. */
  readonly stats: {
    readonly played: string;
    readonly won: string;
    readonly lost: string;
    readonly drawn: string;
    readonly online: string;
    readonly byGame: string;
    readonly latest: string;
    /** Games a room saw, and games kept on a device. */
    readonly sources: (verified: number, imported: number) => string;
    readonly outcome: { readonly won: string; readonly lost: string; readonly drawn: string };
    /** Who the game was against, when not another account. */
    readonly guest: string;
    readonly local: string;
    readonly computer: (level: string) => string;
    readonly verified: string;
    readonly imported: string;
    readonly none: string;
    /** The season's outline before any game. */
    readonly empty: string;
    readonly loading: string;
  };
}
