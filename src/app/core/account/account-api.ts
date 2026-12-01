import { Injectable } from '@angular/core';
import {
  type AccountError,
  type AccountStats,
  type ImportAnswer,
  type ImportedGame,
  IMPORT_PATH,
  AUTH_PATH,
  type AvatarId,
  type LinkPurpose,
  type MailLang,
  type Me,
  ME_PATH,
  STATS_PATH,
} from '@protocol';
import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from '@simplewebauthn/browser';

/** An answer of the accounts' API: what it gave, or why it refused. */
export type Answer<T> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: AccountError };

/** WebAuthn options and the challenge they belong to. */
export interface Ceremony<T> {
  readonly challengeId: string;
  readonly options: T;
}

/**
 * The accounts' HTTP API, on the app's own origin: the session travels in its cookie (same origin,
 * so fetch sends it). A request that never reaches the server answers `unavailable`.
 */
@Injectable({ providedIn: 'root' })
export class AccountApi {
  /** The signed-in account, or null when there is none. */
  async me(): Promise<Answer<Me | null>> {
    const answer = await this.call<{ me: Me | null }>('GET', ME_PATH);
    return answer.ok ? { ok: true, value: answer.value.me } : answer;
  }

  registerOptions(alias: string, email: string) {
    return this.call<Ceremony<PublicKeyCredentialCreationOptionsJSON>>(
      'POST',
      `${AUTH_PATH}/register/options`,
      {
        alias,
        email,
      },
    );
  }

  register(challengeId: string, response: RegistrationResponseJSON) {
    return this.session(`${AUTH_PATH}/register`, { challengeId, response });
  }

  signInOptions() {
    return this.call<Ceremony<PublicKeyCredentialRequestOptionsJSON>>(
      'POST',
      `${AUTH_PATH}/sign-in/options`,
    );
  }

  signIn(challengeId: string, response: AuthenticationResponseJSON) {
    return this.session(`${AUTH_PATH}/sign-in`, { challengeId, response });
  }

  sendLink(email: string, purpose: LinkPurpose, lang: MailLang, alias?: string) {
    return this.call<null>('POST', `${AUTH_PATH}/link`, { email, purpose, lang, alias });
  }

  openLink(token: string) {
    return this.session(`${AUTH_PATH}/link/open`, { token });
  }

  signOut() {
    return this.call<null>('POST', `${AUTH_PATH}/sign-out`);
  }

  /** The signed-in account's season: figures by game and its latest games. */
  stats() {
    return this.call<AccountStats>('GET', STATS_PATH);
  }

  /** Sends a batch of this device's finished games; answers how many were new. */
  importGames(games: readonly ImportedGame[]) {
    return this.call<ImportAnswer>('POST', IMPORT_PATH, { games });
  }

  /** Changes the alias, the avatar, or both. */
  update(changes: { alias?: string; avatar?: AvatarId }) {
    return this.session(ME_PATH, changes, 'PATCH');
  }

  remove() {
    return this.call<null>('DELETE', ME_PATH);
  }

  /** A request that answers with the account (a session opened, or the account changed). */
  private async session(path: string, body: unknown, method = 'POST'): Promise<Answer<Me>> {
    const answer = await this.call<{ me: Me }>(method, path, body);
    return answer.ok ? { ok: true, value: answer.value.me } : answer;
  }

  private async call<T>(method: string, path: string, body?: unknown): Promise<Answer<T>> {
    let response: Response;
    try {
      response = await fetch(path, {
        method,
        headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      return { ok: false, error: 'unavailable' };
    }
    if (response.ok) {
      const text = await response.text();
      return { ok: true, value: (text ? JSON.parse(text) : null) as T };
    }
    const refusal = (await response.json().catch(() => null)) as { error?: AccountError } | null;
    return { ok: false, error: refusal?.error ?? 'unavailable' };
  }
}
