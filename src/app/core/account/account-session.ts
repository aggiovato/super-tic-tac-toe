import { DOCUMENT, effect, inject, Injectable, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { DevicePlayer } from '@storage';
import type { AvatarId, MailLang, Me } from '@protocol';
import { AccountApi, type Answer } from './account-api';
import { PASSKEY_CLIENT } from './passkey-client';
import { DeviceHistory } from './device-history';
import type { AccountProblem, AccountResult } from './account.model';

/** Set once someone signed in on this device: the ticket then opens on "Sign in". */
const KNOWN = 'super3t.account-known';
/** The last account seen signed in here: shown at once on the next start, then confirmed. */
const LAST_ME = 'super3t.account-me';

const done: AccountResult = { ok: true };
const refused = (problem: AccountProblem): AccountResult => ({ ok: false, problem });

/**
 * The player's account on this device: who is signed in (`me`, null for a guest, read from the
 * API at start where someone signed in before), and the actions that change it. Passkeys go through the browser's own dialog
 * (`@simplewebauthn/browser`); closing it is `cancelled`, a device without them `no-passkey`.
 */
@Injectable({ providedIn: 'root' })
export class Account {
  private readonly api = inject(AccountApi);
  private readonly passkeys = inject(PASSKEY_CLIENT);
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage ?? null;

  /**
   * The signed-in account; null for a guest. Where someone signed in before it starts as the last
   * account seen here, so its alias and avatar show from the first frame; the API then confirms it
   * (or says the session ended, and it clears).
   */
  readonly me = signal<Me | null>(this.remembered());
  /** The API has answered at least once (or could not be reached): `me` can be trusted. */
  readonly ready = signal(false);
  /** Someone has signed in on this device before. */
  readonly known = signal(this.read(KNOWN) === '1');

  constructor() {
    this.followGames();
    // Only a device someone signed in on can hold a session: a guest's start asks nothing.
    if (this.known()) {
      void this.refresh();
    } else {
      this.ready.set(true);
    }
  }

  /**
   * Games played signed in are the account's: its id goes on each game saved here, and those games
   * go to it by themselves when it signs in and after each page change (a game just left). Started
   * with the session, which loads with the first account surface, never with the app's start.
   */
  private followGames(): void {
    const player = inject(DevicePlayer);
    const history = inject(DeviceHistory);
    const sync = () => {
      const id = this.me()?.id;
      if (id) {
        void history.sync(id);
      }
    };
    effect(() => {
      player.id.set(this.me()?.id ?? null);
      sync();
    });
    inject(Router, { optional: true })?.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        sync();
      }
    });
  }

  /** Asks the API who is signed in; out of reach, it keeps what it knew. */
  async refresh(): Promise<void> {
    const answer = await this.api.me();
    if (answer.ok) {
      this.setMe(answer.value);
    }
    this.ready.set(true);
  }

  /** Creates an account with a passkey this device saves. */
  async signUp(alias: string, email: string): Promise<AccountResult> {
    if (!this.passkeys.supported()) {
      return refused('no-passkey');
    }
    const options = await this.api.registerOptions(alias, email);
    if (!options.ok) {
      return refused(options.error);
    }
    try {
      const response = await this.passkeys.register(options.value.options);
      return this.signedIn(await this.api.register(options.value.challengeId, response));
    } catch {
      // The dialog ended without a passkey (closed, no authenticator): the link is offered.
      return refused('cancelled');
    }
  }

  /** Signs in with any passkey of this site the device offers. */
  async signIn(): Promise<AccountResult> {
    if (!this.passkeys.supported()) {
      return refused('no-passkey');
    }
    const options = await this.api.signInOptions();
    if (!options.ok) {
      return refused(options.error);
    }
    try {
      const response = await this.passkeys.authenticate(options.value.options);
      return this.signedIn(await this.api.signIn(options.value.challengeId, response));
    } catch {
      // The dialog ended without a passkey (closed, no authenticator): the link is offered.
      return refused('cancelled');
    }
  }

  /** Emails a link: to sign in, or to create the account with `alias`. */
  async sendLink(email: string, lang: MailLang, alias?: string): Promise<AccountResult> {
    const answer = await this.api.sendLink(email, alias ? 'sign-up' : 'sign-in', lang, alias);
    return answer.ok ? done : refused(answer.error);
  }

  /** Opens an emailed link's token: the account it created, or signed in to. */
  async openLink(token: string): Promise<AccountResult> {
    return this.signedIn(await this.api.openLink(token));
  }

  async rename(alias: string): Promise<AccountResult> {
    return this.update({ alias });
  }

  /** Wears another avatar of the list. */
  async setAvatar(avatar: AvatarId): Promise<AccountResult> {
    return this.update({ avatar });
  }

  private async update(changes: { alias?: string; avatar?: AvatarId }): Promise<AccountResult> {
    const answer = await this.api.update(changes);
    if (!answer.ok) {
      return refused(answer.error);
    }
    this.setMe(answer.value);
    return done;
  }

  async signOut(): Promise<void> {
    await this.api.signOut();
    this.setMe(null);
  }

  async remove(): Promise<AccountResult> {
    const answer = await this.api.remove();
    if (!answer.ok) {
      return refused(answer.error);
    }
    this.setMe(null);
    return done;
  }

  private signedIn(answer: Answer<Me>): AccountResult {
    if (!answer.ok) {
      return refused(answer.error);
    }
    this.setMe(answer.value);
    this.known.set(true);
    this.write(KNOWN, '1');
    return done;
  }

  private setMe(me: Me | null): void {
    this.me.set(me);
    if (me) {
      this.write(LAST_ME, JSON.stringify(me));
    } else {
      this.forget(LAST_ME);
    }
  }

  /** The last account seen here, if someone signed in on this device and it can be read. */
  private remembered(): Me | null {
    if (this.read(KNOWN) !== '1') {
      return null;
    }
    try {
      const me = JSON.parse(this.read(LAST_ME) ?? 'null') as Me | null;
      return me && typeof me.id === 'string' && typeof me.alias === 'string' ? me : null;
    } catch {
      return null;
    }
  }

  private forget(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // Private mode: nothing was kept.
    }
  }

  private read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  private write(key: string, value: string): void {
    try {
      this.storage?.setItem(key, value);
    } catch {
      // Private mode: the device just does not remember.
    }
  }
}
