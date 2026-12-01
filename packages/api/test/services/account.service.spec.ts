import { describe, expect, it } from 'vitest';
import { SESSION_MS } from '../../src/services/account.service';
import { accountsHarness, RP } from '../support/accounts';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** An account made with a passkey: its session, and the harness. */
async function signedUp(alias = 'Ana', email = 'ana@example.com') {
  const harness = accountsHarness();
  const options = await harness.service.registerOptions(RP, alias, email);
  if (!options.ok) throw new Error(options.error);
  const session = await harness.service.register(RP, options.challengeId, {
    id: 'key-1',
    ok: true,
  });
  if (!session.ok) throw new Error(session.error);
  return { ...harness, session };
}

describe('the accounts service', () => {
  it('creates an account with a passkey and signs it in', async () => {
    const { session, repository } = await signedUp();
    expect(session.me).toMatchObject({
      alias: 'Ana',
      email: 'ana@example.com',
      emailVerified: false,
    });
    expect(await repository.passkeyById('key-1')).toMatchObject({ userId: session.me.id });
  });

  it('refuses a bad or taken alias or email before asking the device', async () => {
    const { service, ceremonies } = await signedUp();
    expect(await service.registerOptions(RP, 'a b', 'x@y.es')).toEqual({
      ok: false,
      error: 'invalid-alias',
    });
    expect(await service.registerOptions(RP, 'Bea', 'nope')).toEqual({
      ok: false,
      error: 'invalid-email',
    });
    expect(await service.registerOptions(RP, 'ANA', 'b@y.es')).toEqual({
      ok: false,
      error: 'alias-taken',
    });
    expect(await service.registerOptions(RP, 'Bea', 'ANA@example.com')).toEqual({
      ok: false,
      error: 'email-taken',
    });
    expect(ceremonies.issued).toHaveLength(1);
  });

  it('takes a registration once, before it expires, and only with an answer that verifies', async () => {
    const { service, later } = accountsHarness();
    const first = await service.registerOptions(RP, 'Ana', 'ana@example.com');
    if (!first.ok) throw new Error(first.error);
    expect(await service.register(RP, first.challengeId, { id: 'k', ok: false })).toEqual({
      ok: false,
      error: 'passkey-refused',
    });
    // The challenge went with the refused answer.
    expect(await service.register(RP, first.challengeId, { id: 'k', ok: true })).toEqual({
      ok: false,
      error: 'expired',
    });
    const second = await service.registerOptions(RP, 'Ana', 'ana@example.com');
    if (!second.ok) throw new Error(second.error);
    later(5 * MINUTE);
    expect(await service.register(RP, second.challengeId, { id: 'k', ok: true })).toEqual({
      ok: false,
      error: 'expired',
    });
  });

  it('signs in with a known passkey, counting its use', async () => {
    const { service, repository, session } = await signedUp();
    const { challengeId } = await service.signInOptions(RP);
    const signedIn = await service.signIn(RP, challengeId, { id: 'key-1', ok: true });
    expect(signedIn).toMatchObject({ ok: true, me: { id: session.me.id } });
    expect(await repository.passkeyById('key-1')).toMatchObject({ counter: 1 });
    const again = await service.signInOptions(RP);
    expect(await service.signIn(RP, again.challengeId, { id: 'stranger', ok: true })).toEqual({
      ok: false,
      error: 'passkey-refused',
    });
  });

  it('creates an account from an emailed link, verifying the email, once', async () => {
    const { service, mailer } = accountsHarness();
    expect(
      await service.requestLink({
        origin: RP.origin,
        email: ' Bea@Example.com ',
        purpose: 'sign-up',
        alias: 'Bea',
        lang: 'en',
      }),
    ).toEqual({ ok: true });
    expect(mailer.sent[0]).toMatchObject({
      to: 'bea@example.com',
      purpose: 'sign-up',
      lang: 'en',
      alias: 'Bea',
    });
    expect(mailer.sent[0]?.url).toMatch(
      /^https:\/\/super3t\.aggiovato\.dev\/account\/link\?token=/,
    );
    const token = mailer.lastToken();
    expect(await service.useLink(token)).toMatchObject({
      ok: true,
      me: { alias: 'Bea', email: 'bea@example.com', emailVerified: true },
    });
    expect(await service.useLink(token)).toEqual({ ok: false, error: 'expired' });
  });

  it('sends a sign-in link only to an email with an account, answering the same either way', async () => {
    const { service, mailer, session, later } = await signedUp();
    const ask = (email: string) =>
      service.requestLink({ origin: RP.origin, email, purpose: 'sign-in', lang: 'es' });
    expect(await ask('nobody@example.com')).toEqual({ ok: true });
    expect(mailer.sent).toHaveLength(0);
    expect(await ask('ana@example.com')).toEqual({ ok: true });
    expect(mailer.sent[0]).toMatchObject({ purpose: 'sign-in', alias: 'Ana' });
    const token = mailer.lastToken();
    later(15 * MINUTE);
    expect(await service.useLink(token)).toEqual({ ok: false, error: 'expired' });
    await ask('ana@example.com');
    expect(await service.useLink(mailer.lastToken())).toMatchObject({
      ok: true,
      me: { id: session.me.id, emailVerified: true },
    });
  });

  it('keeps a session for 30 days, renewing it once half is gone, and ends it on sign out', async () => {
    const { service, session, later } = await signedUp();
    expect(session.expiresAt - 1_000_000).toBe(SESSION_MS);
    later(10 * DAY);
    expect(await service.session(session.token)).toMatchObject({ renewedTo: null });
    later(6 * DAY);
    const renewed = await service.session(session.token);
    expect(renewed?.renewedTo).toBe(1_000_000 + 16 * DAY + SESSION_MS);
    await service.signOut(session.token);
    expect(await service.session(session.token)).toBeNull();
  });

  it('renames the account and deletes it with its sessions', async () => {
    const { service, session } = await signedUp();
    expect(await service.update(session.me.id, { alias: 'x' })).toEqual({
      ok: false,
      error: 'invalid-alias',
    });
    expect(await service.update(session.me.id, { alias: 'Anita' })).toMatchObject({
      ok: true,
      me: { alias: 'Anita' },
    });
    await service.deleteAccount(session.me.id);
    expect(await service.session(session.token)).toBeNull();
  });

  it('wears the neutral avatar until another of the list is chosen', async () => {
    const { service, session } = await signedUp();
    expect(session.me.avatar).toBe('neutral');
    expect(await service.update(session.me.id, { avatar: 'pirate' })).toEqual({
      ok: false,
      error: 'invalid-avatar',
    });
    expect(await service.update(session.me.id, { avatar: 'sailor' })).toMatchObject({
      ok: true,
      me: { avatar: 'sailor', alias: 'Ana' },
    });
  });
});
