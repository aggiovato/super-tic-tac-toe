import { describe, expect, it } from 'vitest';
import { signedUp } from '../support/accounts';

describe('an account’s profile', () => {
  it('renames the account and deletes it with its sessions', async () => {
    const { auth, profile, session } = await signedUp();
    expect(await profile.update(session.me.id, { alias: 'x' })).toEqual({
      ok: false,
      error: 'invalid-alias',
    });
    expect(await profile.update(session.me.id, { alias: 'Anita' })).toMatchObject({
      ok: true,
      me: { alias: 'Anita' },
    });
    await profile.deleteAccount(session.me.id);
    expect(await auth.session(session.token)).toBeNull();
  });

  it('wears the neutral avatar until another of the list is chosen', async () => {
    const { profile, session } = await signedUp();
    expect(session.me.avatar).toBe('neutral');
    expect(await profile.update(session.me.id, { avatar: 'pirate' })).toEqual({
      ok: false,
      error: 'invalid-avatar',
    });
    expect(await profile.update(session.me.id, { avatar: 'sailor' })).toMatchObject({
      ok: true,
      me: { avatar: 'sailor', alias: 'Ana' },
    });
  });
});
