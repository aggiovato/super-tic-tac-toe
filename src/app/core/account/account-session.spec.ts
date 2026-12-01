import { TestBed } from '@angular/core/testing';
import type { Me } from '@protocol';
import { GameRepository, MemoryRepository } from '@storage';
import { Account } from './account-session';
import { PASSKEY_CLIENT, type PasskeyClient } from './passkey-client';

const ana: Me = {
  id: 'u1',
  alias: 'Ana',
  email: 'ana@example.com',
  emailVerified: false,
  avatar: 'neutral',
  createdAt: 0,
};

/** A fake accounts' API: each path answers with a status and a body; every call is recorded. */
function serve(routes: Record<string, [number, unknown]>) {
  const calls: { path: string; method: string; body: unknown }[] = [];
  vi.stubGlobal('fetch', (path: string, init: RequestInit) => {
    calls.push({
      path,
      method: init.method ?? 'GET',
      body: init.body ? JSON.parse(init.body as string) : undefined,
    });
    const [status, body] = routes[`${init.method ?? 'GET'} ${path}`] ?? [
      503,
      { error: 'unavailable' },
    ];
    return Promise.resolve(new Response(body === null ? null : JSON.stringify(body), { status }));
  });
  return calls;
}

function account(passkeys: Partial<PasskeyClient> = {}) {
  TestBed.configureTestingModule({
    providers: [
      // The session follows this device's games: none here.
      { provide: GameRepository, useValue: new MemoryRepository() },
      {
        provide: PASSKEY_CLIENT,
        useValue: {
          supported: () => true,
          register: () => Promise.resolve({ id: 'k' }),
          authenticate: () => Promise.resolve({ id: 'k' }),
          ...passkeys,
        },
      },
    ],
  });
  return TestBed.inject(Account);
}

describe('the account on this device', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('starts as whoever the API says is signed in, on a device someone signed in on', async () => {
    localStorage.setItem('super3t.account-known', '1');
    serve({ 'GET /api/me': [200, { me: ana }] });
    const signedIn = account();
    await vi.waitFor(() => expect(signedIn.ready()).toBe(true));
    expect(signedIn.me()).toEqual(ana);
  });

  it('shows the last account seen here at once, then follows what the API says', async () => {
    localStorage.setItem('super3t.account-known', '1');
    localStorage.setItem('super3t.account-me', JSON.stringify({ ...ana, avatar: 'sailor' }));
    serve({ 'GET /api/me': [200, { me: null }] });
    const remembered = account();
    // From the first frame, before the API answers.
    expect(remembered.me()?.avatar).toBe('sailor');
    // The session ended elsewhere: the device forgets it.
    await vi.waitFor(() => expect(remembered.me()).toBeNull());
    expect(localStorage.getItem('super3t.account-me')).toBeNull();
  });

  it('keeps the account seen, and forgets it on signing out', async () => {
    localStorage.setItem('super3t.account-known', '1');
    serve({ 'GET /api/me': [200, { me: ana }], 'POST /api/auth/sign-out': [204, null] });
    const me = account();
    await vi.waitFor(() => expect(localStorage.getItem('super3t.account-me')).toContain('"Ana"'));
    await me.signOut();
    expect(localStorage.getItem('super3t.account-me')).toBeNull();
  });

  it('asks nothing on a guest’s device, and is ready at once', () => {
    const calls = serve({});
    const guest = account();
    expect(guest.ready()).toBe(true);
    expect(guest.me()).toBeNull();
    expect(calls).toHaveLength(0);
  });

  it('creates an account with the device’s passkey and remembers someone signed in here', async () => {
    const calls = serve({
      'GET /api/me': [200, { me: null }],
      'POST /api/auth/register/options': [200, { challengeId: 'c1', options: { challenge: 'x' } }],
      'POST /api/auth/register': [200, { me: ana }],
    });
    const me = account();
    expect(await me.signUp('Ana', 'ana@example.com')).toEqual({ ok: true });
    expect(me.me()).toEqual(ana);
    expect(me.known()).toBe(true);
    expect(calls.find((call) => call.path === '/api/auth/register')?.body).toEqual({
      challengeId: 'c1',
      response: { id: 'k' },
    });
  });

  it('says why it could not: a taken alias, a closed passkey dialog, a device without passkeys', async () => {
    serve({
      'GET /api/me': [200, { me: null }],
      'POST /api/auth/register/options': [409, { error: 'alias-taken' }],
      'POST /api/auth/sign-in/options': [200, { challengeId: 'c2', options: { challenge: 'y' } }],
    });
    const closed = Object.assign(new Error('closed'), { name: 'NotAllowedError' });
    const me = account({ authenticate: () => Promise.reject(closed) });
    expect(await me.signUp('Ana', 'ana@example.com')).toEqual({
      ok: false,
      problem: 'alias-taken',
    });
    expect(await me.signIn()).toEqual({ ok: false, problem: 'cancelled' });
    TestBed.resetTestingModule();
    expect(await account({ supported: () => false }).signIn()).toEqual({
      ok: false,
      problem: 'no-passkey',
    });
  });

  it('asks for a link to create the account or to sign in, and opens one', async () => {
    const calls = serve({
      'GET /api/me': [200, { me: null }],
      'POST /api/auth/link': [202, null],
      'POST /api/auth/link/open': [200, { me: ana }],
    });
    const me = account();
    await me.sendLink('ana@example.com', 'es', 'Ana');
    await me.sendLink('ana@example.com', 'en');
    expect(calls.filter((call) => call.path === '/api/auth/link').map((call) => call.body)).toEqual(
      [
        { email: 'ana@example.com', purpose: 'sign-up', lang: 'es', alias: 'Ana' },
        { email: 'ana@example.com', purpose: 'sign-in', lang: 'en' },
      ],
    );
    expect(await me.openLink('t0k')).toEqual({ ok: true });
    expect(me.me()).toEqual(ana);
  });

  it('signs out and deletes the account, leaving a guest', async () => {
    localStorage.setItem('super3t.account-known', '1');
    serve({
      'GET /api/me': [200, { me: ana }],
      'POST /api/auth/sign-out': [204, null],
      'DELETE /api/me': [204, null],
    });
    const me = account();
    await vi.waitFor(() => expect(me.me()).toEqual(ana));
    await me.signOut();
    expect(me.me()).toBeNull();
    me.me.set(ana);
    expect(await me.remove()).toEqual({ ok: true });
    expect(me.me()).toBeNull();
  });

  it('answers unavailable when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    const me = account();
    expect(await me.sendLink('ana@example.com', 'es')).toEqual({
      ok: false,
      problem: 'unavailable',
    });
  });
});
