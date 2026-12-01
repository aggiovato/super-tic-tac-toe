import {
  type AccountError,
  DEFAULT_AVATAR,
  isAlias,
  isAvatar,
  isEmailAddress,
  type LinkPurpose,
  type MailLang,
  type Me,
} from '@protocol';
import type {
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
} from '@simplewebauthn/server';
import { emailKey } from '../domain/alias';
import type { Mailer } from '../email/mailer';
import type { User } from '../models';
import type { AccountRepository } from '../repositories/account.repository';
import { credentialIdOf, type PasskeyCeremonies, type RelyingParty } from '../security/passkeys';
import { hashOf, newToken } from '../security/tokens';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
/** A session lasts this long, and is renewed once less than half of it is left. */
export const SESSION_MS = 30 * DAY;
const RENEW_BELOW_MS = 15 * DAY;
const CHALLENGE_MS = 5 * MINUTE;
const LINK_MS = 15 * MINUTE;

/** A use case's answer: what it gives, or why it refused. */
export type Outcome<T> =
  ({ readonly ok: true } & T) | { readonly ok: false; readonly error: AccountError };

/** A session opened: the token for the cookie (never stored), until when, and whose. */
export interface OpenedSession {
  readonly token: string;
  readonly expiresAt: number;
  readonly me: Me;
}

/** Asking for a link by email. */
export interface LinkRequest {
  readonly origin: string;
  readonly email: unknown;
  readonly purpose: LinkPurpose;
  readonly alias?: unknown;
  readonly lang: MailLang;
}

/** The clock and the ids a service uses: the real ones, or a test's. */
export interface AccountServiceOptions {
  readonly clock?: () => number;
  readonly newId?: () => string;
}

const refuse = (error: AccountError) => ({ ok: false as const, error });

/** The account as its owner sees it. */
export const meOf = (user: User): Me => ({
  id: user.id,
  alias: user.alias,
  email: user.email,
  emailVerified: user.emailVerifiedAt !== null,
  avatar: isAvatar(user.avatar) ? user.avatar : DEFAULT_AVATAR,
  createdAt: user.createdAt,
});

/**
 * The accounts' use cases: creating one with a passkey (or an email link where there is none),
 * signing in with a passkey or a link, the session behind the cookie, the alias and deleting the
 * account. The clock and ids are injected, so tests own them.
 */
export class AccountService {
  private readonly clock: () => number;
  private readonly newId: () => string;

  constructor(
    private readonly accounts: AccountRepository,
    private readonly passkeys: PasskeyCeremonies,
    private readonly mailer: Mailer,
    { clock = () => Date.now(), newId = () => crypto.randomUUID() }: AccountServiceOptions = {},
  ) {
    this.clock = clock;
    this.newId = newId;
  }

  /** Checks the alias and the email are free, then the options for the device's passkey. */
  async registerOptions(
    rp: RelyingParty,
    alias: unknown,
    email: unknown,
  ): Promise<Outcome<{ challengeId: string; options: PublicKeyCredentialCreationOptionsJSON }>> {
    const problem = await this.newAccountProblem(alias, email);
    if (problem) {
      return refuse(problem);
    }
    const userId = this.newId();
    const options = await this.passkeys.registrationOptions(rp, {
      id: userId,
      alias: alias as string,
    });
    const challengeId = this.newId();
    await this.accounts.saveChallenge({
      id: challengeId,
      challenge: options.challenge,
      purpose: 'register',
      userId,
      alias: alias as string,
      email: emailKey(email as string),
      expiresAt: this.clock() + CHALLENGE_MS,
    });
    return { ok: true, challengeId, options };
  }

  /** Creates the account with its first passkey and signs it in. */
  async register(
    rp: RelyingParty,
    challengeId: string,
    response: unknown,
  ): Promise<Outcome<OpenedSession>> {
    const now = this.clock();
    const challenge = await this.accounts.takeChallenge(challengeId, now);
    if (
      challenge?.purpose !== 'register' ||
      !challenge.userId ||
      !challenge.alias ||
      !challenge.email
    ) {
      return refuse('expired');
    }
    const credential = await this.passkeys.verifyRegistration(rp, response, challenge.challenge);
    if (!credential) {
      return refuse('passkey-refused');
    }
    const created = await this.accounts.createUser({
      id: challenge.userId,
      alias: challenge.alias,
      email: challenge.email,
      emailVerifiedAt: null,
      avatar: DEFAULT_AVATAR,
      createdAt: now,
    });
    if (created !== 'created') {
      return refuse(created);
    }
    await this.accounts.addPasskey({
      ...credential,
      userId: challenge.userId,
      createdAt: now,
      lastUsedAt: now,
    });
    return this.open(challenge.userId);
  }

  /** The options for signing in with any passkey of this site (no alias or email asked). */
  async signInOptions(
    rp: RelyingParty,
  ): Promise<{ challengeId: string; options: PublicKeyCredentialRequestOptionsJSON }> {
    const options = await this.passkeys.signInOptions(rp);
    const challengeId = this.newId();
    await this.accounts.saveChallenge({
      id: challengeId,
      challenge: options.challenge,
      purpose: 'sign-in',
      userId: null,
      alias: null,
      email: null,
      expiresAt: this.clock() + CHALLENGE_MS,
    });
    return { challengeId, options };
  }

  async signIn(
    rp: RelyingParty,
    challengeId: string,
    response: unknown,
  ): Promise<Outcome<OpenedSession>> {
    const now = this.clock();
    const challenge = await this.accounts.takeChallenge(challengeId, now);
    if (challenge?.purpose !== 'sign-in') {
      return refuse('expired');
    }
    const id = credentialIdOf(response);
    const passkey = id ? await this.accounts.passkeyById(id) : null;
    const verified = passkey
      ? await this.passkeys.verifySignIn(rp, response, challenge.challenge, passkey)
      : null;
    if (!passkey || !verified) {
      return refuse('passkey-refused');
    }
    await this.accounts.usePasskey(passkey.id, verified.counter, now);
    return this.open(passkey.userId);
  }

  /**
   * Sends a link: to create an account (the alias and email must be free), or to sign in. Asked
   * to sign in an email with no account, it answers the same and sends nothing, so nobody learns
   * whose email has one.
   */
  async requestLink(request: LinkRequest): Promise<Outcome<object>> {
    const { email, purpose, alias } = request;
    let name: string;
    if (purpose === 'sign-up') {
      const problem = await this.newAccountProblem(alias, email);
      if (problem) {
        return refuse(problem);
      }
      name = alias as string;
    } else {
      if (!isEmailAddress(email)) {
        return refuse('invalid-email');
      }
      const user = await this.accounts.userByEmail(email);
      if (!user) {
        return { ok: true };
      }
      name = user.alias;
    }
    const token = newToken();
    const to = emailKey(email as string);
    await this.accounts.saveEmailLink({
      tokenHash: await hashOf(token),
      email: to,
      purpose,
      alias: purpose === 'sign-up' ? name : null,
      expiresAt: this.clock() + LINK_MS,
    });
    const url = `${request.origin}/account/link?token=${encodeURIComponent(token)}`;
    await this.mailer.sendLink({ to, url, purpose, lang: request.lang, alias: name });
    return { ok: true };
  }

  /** Opens a link once: creates the account it asked for, or signs in; the email is verified. */
  async useLink(token: string): Promise<Outcome<OpenedSession>> {
    const now = this.clock();
    const link = await this.accounts.takeEmailLink(await hashOf(token), now);
    if (!link) {
      return refuse('expired');
    }
    if (link.purpose === 'sign-up' && link.alias) {
      const created = await this.accounts.createUser({
        id: this.newId(),
        alias: link.alias,
        email: link.email,
        emailVerifiedAt: now,
        avatar: DEFAULT_AVATAR,
        createdAt: now,
      });
      // The same person opening a second sign-up link: the account exists, so it signs in.
      if (created === 'alias-taken') {
        return refuse(created);
      }
    }
    const user = await this.accounts.userByEmail(link.email);
    if (!user) {
      return refuse('expired');
    }
    await this.accounts.markEmailVerified(user.id, now);
    return this.open(user.id);
  }

  /** The account behind a cookie's token, with a new expiry when the session was renewed. */
  async session(token: string): Promise<{ me: Me; renewedTo: number | null } | null> {
    const now = this.clock();
    const hash = await hashOf(token);
    const found = await this.accounts.sessionUser(hash, now);
    if (!found) {
      return null;
    }
    if (found.expiresAt - now >= RENEW_BELOW_MS) {
      return { me: meOf(found.user), renewedTo: null };
    }
    const renewedTo = now + SESSION_MS;
    await this.accounts.renewSession(hash, renewedTo);
    return { me: meOf(found.user), renewedTo };
  }

  async signOut(token: string): Promise<void> {
    await this.accounts.deleteSession(await hashOf(token));
  }

  /** Changes what the account shows: its alias, its avatar, or both; nothing given is kept. */
  async update(
    userId: string,
    changes: { alias?: unknown; avatar?: unknown },
  ): Promise<Outcome<{ me: Me }>> {
    const { alias, avatar } = changes;
    if (avatar !== undefined && !isAvatar(avatar)) {
      return refuse('invalid-avatar');
    }
    if (alias !== undefined) {
      if (!isAlias(alias)) {
        return refuse('invalid-alias');
      }
      if ((await this.accounts.setAlias(userId, alias)) === 'taken') {
        return refuse('alias-taken');
      }
    }
    if (avatar !== undefined) {
      await this.accounts.setAvatar(userId, avatar);
    }
    const user = await this.accounts.userById(userId);
    return user ? { ok: true, me: meOf(user) } : refuse('signed-out');
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.accounts.deleteUser(userId);
  }

  /** Why an alias and an email cannot make a new account, if they cannot. */
  private async newAccountProblem(alias: unknown, email: unknown): Promise<AccountError | null> {
    if (!isAlias(alias)) {
      return 'invalid-alias';
    }
    if (!isEmailAddress(email)) {
      return 'invalid-email';
    }
    if (await this.accounts.userByAlias(alias)) {
      return 'alias-taken';
    }
    return (await this.accounts.userByEmail(email)) ? 'email-taken' : null;
  }

  private async open(userId: string): Promise<Outcome<OpenedSession>> {
    const user = await this.accounts.userById(userId);
    if (!user) {
      return refuse('signed-out');
    }
    const token = newToken();
    const now = this.clock();
    const expiresAt = now + SESSION_MS;
    await this.accounts.createSession({
      tokenHash: await hashOf(token),
      userId,
      createdAt: now,
      expiresAt,
    });
    return { ok: true, token, expiresAt, me: meOf(user) };
  }
}
