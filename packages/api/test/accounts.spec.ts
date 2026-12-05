import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { type AccountEnv, accountRoutes } from '../src/controllers/accounts.controller';
import worker from '../src/index';
import { MemoryResultRepository } from '../src/repositories';
import { StatsService } from '../src/services';
import { accountsHarness } from './support/accounts';

const APP = 'https://super3t.aggiovato.dev';

/** The accounts' routes on a memory harness, as the Worker mounts them. */
function routes(options: { database?: boolean; allowed?: boolean } = {}) {
  const harness = accountsHarness();
  const results = new MemoryResultRepository();
  const services = {
    auth: harness.auth,
    profile: harness.profile,
    stats: new StatsService(results, harness.repository),
  };
  const { auth, me } = accountRoutes(() => (options.database === false ? null : services));
  const bindings: AccountEnv = {
    APP_ORIGIN: APP,
    AUTH_REQUESTS: { limit: () => Promise.resolve({ success: options.allowed ?? true }) },
  };
  const call = (path: string, init: RequestInit & { json?: unknown; cookie?: string } = {}) => {
    const headers = new Headers(init.headers);
    if (init.json !== undefined) headers.set('content-type', 'application/json');
    if (init.cookie) headers.set('cookie', init.cookie);
    if (!headers.has('origin') && (init.method ?? 'GET') !== 'GET') headers.set('origin', APP);
    const request = {
      ...init,
      headers,
      body: init.json === undefined ? init.body : JSON.stringify(init.json),
    };
    return path.startsWith('/me')
      ? me.request(path.slice(3) || '/', request, bindings)
      : auth.request(path, request, bindings);
  };
  return { ...harness, results, call };
}

/** The session cookie a response sets, as a request sends it back. */
const cookieOf = (response: Response) =>
  (response.headers.get('set-cookie') ?? '').split(';')[0] ?? '';

describe('the accounts API', () => {
  it('signs up with a passkey into a session cookie for this host only', async () => {
    const { call } = routes();
    const options = await call('/register/options', {
      method: 'POST',
      json: { alias: 'Ana', email: 'ana@example.com' },
    });
    expect(options.status).toBe(200);
    const { challengeId } = await options.json<{ challengeId: string }>();
    const done = await call('/register', {
      method: 'POST',
      json: { challengeId, response: { id: 'k', ok: true } },
    });
    expect(done.status).toBe(200);
    const cookie = done.headers.get('set-cookie') ?? '';
    expect(cookie).toMatch(/^__Host-session=/);
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/Secure/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Path=\//);
    const me = await call('/me', { cookie: cookieOf(done) });
    expect(await me.json()).toMatchObject({ me: { alias: 'Ana', emailVerified: false } });
  });

  it('answers a taken alias with 409 and an unknown passkey with 401', async () => {
    const { call } = routes();
    const options = await call('/register/options', {
      method: 'POST',
      json: { alias: 'Ana', email: 'a@b.es' },
    });
    const { challengeId } = await options.json<{ challengeId: string }>();
    await call('/register', {
      method: 'POST',
      json: { challengeId, response: { id: 'k', ok: true } },
    });
    const taken = await call('/register/options', {
      method: 'POST',
      json: { alias: 'ana', email: 'z@b.es' },
    });
    expect(taken.status).toBe(409);
    expect(await taken.json()).toEqual({ error: 'alias-taken' });
    const signIn = await (
      await call('/sign-in/options', { method: 'POST' })
    ).json<{ challengeId: string }>();
    const refused = await call('/sign-in', {
      method: 'POST',
      json: { challengeId: signIn.challengeId, response: { id: 'x', ok: true } },
    });
    expect(refused.status).toBe(401);
  });

  it('takes changes only from the app’s own pages', async () => {
    const { call } = routes();
    const foreign = await call('/link', {
      method: 'POST',
      headers: { origin: 'https://evil.example' },
      json: { email: 'a@b.es' },
    });
    expect(foreign.status).toBe(403);
    const local = await call('/link', {
      method: 'POST',
      headers: { origin: 'http://localhost:4200' },
      json: { email: 'a@b.es' },
    });
    expect(local.status).toBe(202);
  });

  it('signs in from an emailed link and out again', async () => {
    const { call, mailer } = routes();
    await call('/link', {
      method: 'POST',
      json: { email: 'bea@example.com', purpose: 'sign-up', alias: 'Bea', lang: 'en' },
    });
    const opened = await call('/link/open', {
      method: 'POST',
      json: { token: mailer.lastToken() },
    });
    expect(opened.status).toBe(200);
    const cookie = cookieOf(opened);
    expect((await call('/me', { cookie })).status).toBe(200);
    const out = await call('/sign-out', { method: 'POST', cookie });
    expect(out.status).toBe(204);
    expect(out.headers.get('set-cookie')).toMatch(/__Host-session=;/);
    expect(await (await call('/me', { cookie })).json()).toEqual({ me: null });
    expect(
      (await call('/link/open', { method: 'POST', json: { token: mailer.lastToken() } })).status,
    ).toBe(410);
  });

  it('renames and deletes the signed-in account', async () => {
    const { call, mailer } = routes();
    await call('/link', {
      method: 'POST',
      json: { email: 'bea@example.com', purpose: 'sign-up', alias: 'Bea' },
    });
    const cookie = cookieOf(
      await call('/link/open', { method: 'POST', json: { token: mailer.lastToken() } }),
    );
    const renamed = await call('/me', { method: 'PATCH', cookie, json: { alias: 'Beatriz' } });
    expect(await renamed.json()).toMatchObject({ me: { alias: 'Beatriz', avatar: 'neutral' } });
    const dressed = await call('/me', { method: 'PATCH', cookie, json: { avatar: 'porter' } });
    expect(await dressed.json()).toMatchObject({ me: { alias: 'Beatriz', avatar: 'porter' } });
    expect((await call('/me', { method: 'PATCH', cookie, json: { avatar: 'x' } })).status).toBe(
      400,
    );
    expect((await call('/me', { method: 'DELETE', cookie })).status).toBe(204);
    expect(await (await call('/me', { cookie })).json()).toEqual({ me: null });
  });

  it('answers 503 when the database fails, and still signs the device out', async () => {
    const { auth } = accountRoutes(() => {
      const harness = accountsHarness();
      const broken = () => Promise.reject(new Error('down'));
      return {
        auth: Object.assign(harness.auth, { signInOptions: broken, signOut: broken }),
        profile: harness.profile,
        stats: new StatsService(new MemoryResultRepository(), harness.repository),
      };
    });
    const bindings: AccountEnv = { APP_ORIGIN: APP };
    const post = (path: string) =>
      auth.request(
        path,
        { method: 'POST', headers: { origin: APP, cookie: '__Host-session=t' } },
        bindings,
      );
    expect((await post('/sign-in/options')).status).toBe(503);
    const out = await post('/sign-out');
    expect(out.status).toBe(204);
    expect(out.headers.get('set-cookie')).toMatch(/__Host-session=;/);
  });

  it('says when the database or the client’s quota is out', async () => {
    expect(
      (await routes({ database: false }).call('/sign-in/options', { method: 'POST' })).status,
    ).toBe(503);
    expect(
      (await routes({ allowed: false }).call('/sign-in/options', { method: 'POST' })).status,
    ).toBe(429);
  });

  it('is mounted under /api in the Worker', async () => {
    const guest = await worker.request('/api/me', {}, env);
    expect(await guest.json()).toEqual({ me: null });
    const foreign = await worker.request(
      '/api/auth/sign-in/options',
      { method: 'POST', headers: { origin: 'https://evil.example' } },
      env,
    );
    expect(foreign.status).toBe(403);
  });

  it('gives the signed-in account its season, and nothing to a guest', async () => {
    const { call, mailer, results } = routes();
    expect((await call('/me/stats')).status).toBe(401);
    await call('/link', {
      method: 'POST',
      json: { email: 'bea@example.com', purpose: 'sign-up', alias: 'Bea' },
    });
    const opened = await call('/link/open', {
      method: 'POST',
      json: { token: mailer.lastToken() },
    });
    const cookie = cookieOf(opened);
    const { me } = await opened.json<{ me: { id: string } }>();
    await results.record({
      id: 'r1',
      gameId: 'dots',
      variant: '3',
      source: 'online',
      origin: 'room#1',
      users: [me.id, null],
      seat1: 'guest',
      winner: 0,
      moves: 12,
      finishedAt: 9,
    });
    const season = await (await call('/me/stats', { cookie })).json();
    expect(season).toEqual({
      games: { dots: { played: 1, won: 1, lost: 0, drawn: 0, verified: 1 } },
      latest: [
        { gameId: 'dots', outcome: 'won', rival: { kind: 'guest' }, verified: true, finishedAt: 9 },
      ],
    });
  });

  it('imports a signed-in device’s games, and refuses a guest or a bad batch', async () => {
    const { call, mailer } = routes();
    const games = [
      {
        recordId: 'rec-1',
        gameId: 'classic',
        variant: '',
        seat1: 'local',
        winner: 1,
        moves: 7,
        finishedAt: Date.now() - 1000,
      },
    ];
    expect((await call('/me/results/import', { method: 'POST', json: { games } })).status).toBe(
      401,
    );
    await call('/link', {
      method: 'POST',
      json: { email: 'cal@example.com', purpose: 'sign-up', alias: 'Cal' },
    });
    const cookie = cookieOf(
      await call('/link/open', { method: 'POST', json: { token: mailer.lastToken() } }),
    );
    const first = await call('/me/results/import', { method: 'POST', json: { games }, cookie });
    expect(await first.json()).toEqual({ imported: 1 });
    const again = await call('/me/results/import', { method: 'POST', json: { games }, cookie });
    expect(await again.json()).toEqual({ imported: 0 });
    const bad = await call('/me/results/import', {
      method: 'POST',
      json: { games: [{ recordId: 'x' }] },
      cookie,
    });
    expect(bad.status).toBe(400);
    const season = await (
      await call('/me/stats', { cookie })
    ).json<{ latest: { outcome: string; verified: boolean }[] }>();
    expect(season.latest).toMatchObject([{ outcome: 'lost', verified: false }]);
  });
});
