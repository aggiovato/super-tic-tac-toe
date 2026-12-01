import { type AccountError, type LinkPurpose, type MailLang, type Me } from '@protocol';
import { type Context, Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import type { OpenedSession } from '../services/account.service';
import { AccountService } from '../services/account.service';
import type { StatsService } from '../services/stats.service';
import { type OriginRules, relyingPartyOf } from '../security/origins';
import type { RelyingParty } from '../security/passkeys';

/** What the accounts' routes read from the Worker's bindings (structural, so Node tests can pass one). */
export interface AccountEnv extends OriginRules {
  /** Requests to sign up or in, per client address and minute. */
  readonly AUTH_REQUESTS?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

type AccountContext = Context<{ Bindings: AccountEnv; Variables: { rp: RelyingParty } }>;

/** The session cookie, `__Host-session`: this host only, every path, never read by scripts. */
const COOKIE = 'session';

const STATUS: Record<AccountError, 400 | 401 | 403 | 409 | 410 | 429 | 503> = {
  'invalid-alias': 400,
  'invalid-email': 400,
  'invalid-avatar': 400,
  'invalid-import': 400,
  'alias-taken': 409,
  'email-taken': 409,
  expired: 410,
  'passkey-refused': 401,
  'too-many': 429,
  origin: 403,
  'signed-out': 401,
  unavailable: 503,
};

const fail = (c: Context, error: AccountError) => c.json({ error }, STATUS[error]);

async function body(c: Context): Promise<Record<string, unknown>> {
  const parsed: unknown = await c.req.json().catch(() => null);
  return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');
const langOf = (value: unknown): MailLang => (value === 'en' ? 'en' : 'es');

/** Sets the session cookie and answers with the account. */
function startSession(c: Context, session: OpenedSession) {
  setCookie(c, COOKIE, session.token, {
    prefix: 'host',
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
    path: '/',
    expires: new Date(session.expiresAt),
  });
  return c.json({ me: session.me });
}

const tokenOf = (c: Context) => getCookie(c, COOKIE, 'host');

type ServiceOf = (env: AccountEnv) => AccountService | null;
type StatsOf = (env: AccountEnv) => StatsService | null;
type Routes = Hono<{ Bindings: AccountEnv; Variables: { rp: RelyingParty } }>;

/** Only from the app's own pages (its `Origin`): the relying party passkeys are verified for. */
async function fromApp(c: AccountContext, next: () => Promise<void>) {
  const rp = relyingPartyOf(c.req.header('origin'), c.env);
  if (!rp) {
    return fail(c, 'origin');
  }
  c.set('rp', rp);
  return next();
}

/** Signing up or in, a few times a minute per client address. */
async function limited(c: AccountContext, next: () => Promise<void>) {
  const key = c.req.header('cf-connecting-ip') ?? 'local';
  const allowed = (await c.env.AUTH_REQUESTS?.limit({ key }))?.success ?? true;
  if (!allowed) {
    return fail(c, 'too-many');
  }
  return next();
}

const signOutCookie = (c: Context) =>
  deleteCookie(c, COOKIE, { prefix: 'host', secure: true, path: '/' });

/**
 * Runs `use` with the request's service, or answers 503 when the database is out of reach: none
 * configured, or one that fails (it is logged).
 */
function withAccounts(serviceOf: ServiceOf) {
  return async (c: AccountContext, use: (accounts: AccountService) => Promise<Response>) => {
    const accounts = serviceOf(c.env);
    if (!accounts) {
      return fail(c, 'unavailable');
    }
    try {
      return await use(accounts);
    } catch (error) {
      console.error('The accounts could not reach their database.', error);
      return fail(c, 'unavailable');
    }
  };
}

/** Sign up, sign in, links and sign out, under /api/auth. */
function authRoutes(serviceOf: ServiceOf): Routes {
  const auth: Routes = new Hono();
  const run = withAccounts(serviceOf);
  auth.use('*', fromApp, limited);

  auth.post('/register/options', (c) =>
    run(c, async (accounts) => {
      const { alias, email } = await body(c);
      const outcome = await accounts.registerOptions(c.var.rp, alias, email);
      return outcome.ok
        ? c.json({ challengeId: outcome.challengeId, options: outcome.options })
        : fail(c, outcome.error);
    }),
  );
  auth.post('/register', (c) =>
    run(c, async (accounts) => {
      const { challengeId, response } = await body(c);
      const outcome = await accounts.register(c.var.rp, text(challengeId), response);
      return outcome.ok ? startSession(c, outcome) : fail(c, outcome.error);
    }),
  );
  auth.post('/sign-in/options', (c) =>
    run(c, async (accounts) => c.json(await accounts.signInOptions(c.var.rp))),
  );
  auth.post('/sign-in', (c) =>
    run(c, async (accounts) => {
      const { challengeId, response } = await body(c);
      const outcome = await accounts.signIn(c.var.rp, text(challengeId), response);
      return outcome.ok ? startSession(c, outcome) : fail(c, outcome.error);
    }),
  );
  auth.post('/link', (c) =>
    run(c, async (accounts) => {
      const { email, purpose, alias, lang } = await body(c);
      const outcome = await accounts.requestLink({
        origin: c.var.rp.origin,
        email,
        purpose: (purpose === 'sign-up' ? 'sign-up' : 'sign-in') satisfies LinkPurpose,
        alias,
        lang: langOf(lang),
      });
      return outcome.ok ? c.body(null, 202) : fail(c, outcome.error);
    }),
  );
  auth.post('/link/open', (c) =>
    run(c, async (accounts) => {
      const { token } = await body(c);
      const outcome = await accounts.useLink(text(token));
      return outcome.ok ? startSession(c, outcome) : fail(c, outcome.error);
    }),
  );
  auth.post('/sign-out', async (c) => {
    const token = tokenOf(c);
    const accounts = serviceOf(c.env);
    if (token && accounts) {
      // Signed out on this device whatever the database says: the cookie goes either way.
      await accounts.signOut(token).catch((error: unknown) => {
        console.error('The session could not be ended in the database.', error);
      });
    }
    signOutCookie(c);
    return c.body(null, 204);
  });
  return auth;
}

/** The signed-in account, under /api/me: read it (renewing the session), rename it, delete it. */
function meRoutes(serviceOf: ServiceOf, statsOf: StatsOf): Routes {
  const me: Routes = new Hono();
  const run = withAccounts(serviceOf);
  me.on(['PATCH', 'DELETE'], '*', fromApp);

  /** Runs `use` for the signed-in account, or answers 401. */
  const signedIn = (
    c: AccountContext,
    use: (accounts: AccountService, who: Me) => Promise<Response>,
  ) => {
    const token = tokenOf(c);
    if (!token) {
      return Promise.resolve(fail(c, 'signed-out'));
    }
    return run(c, async (accounts) => {
      const found = await accounts.session(token);
      if (!found) {
        return fail(c, 'signed-out');
      }
      if (found.renewedTo) {
        startSession(c, { token, expiresAt: found.renewedTo, me: found.me });
      }
      return use(accounts, found.me);
    });
  };

  // A guest is no error: the app asks on every start, and a 401 would be noise in every console.
  me.get('/', async (c) => {
    if (!tokenOf(c)) {
      return c.json({ me: null });
    }
    const answer = await signedIn(c, (_accounts, who) => Promise.resolve(c.json({ me: who })));
    return answer.status === 401 ? c.json({ me: null }) : answer;
  });
  /** The account's season: its figures by game and its latest games. */
  me.get('/stats', (c) =>
    signedIn(c, async (_accounts, who) => {
      const stats = statsOf(c.env);
      return stats ? c.json(await stats.statsOf(who.id)) : fail(c, 'unavailable');
    }),
  );
  /** A device's finished games, kept unverified: answers how many were new. */
  me.post('/results/import', (c) =>
    signedIn(c, async (_accounts, who) => {
      const stats = statsOf(c.env);
      if (!stats) {
        return fail(c, 'unavailable');
      }
      const { games } = await body(c);
      const answer = await stats.importGames(who.id, games);
      return answer.ok ? c.json({ imported: answer.imported }) : fail(c, answer.error);
    }),
  );
  me.patch('/', (c) =>
    signedIn(c, async (accounts, who) => {
      const { alias, avatar } = await body(c);
      const outcome = await accounts.update(who.id, { alias, avatar });
      return outcome.ok ? c.json({ me: outcome.me }) : fail(c, outcome.error);
    }),
  );
  me.delete('/', (c) =>
    signedIn(c, async (accounts, who) => {
      await accounts.deleteAccount(who.id);
      signOutCookie(c);
      return c.body(null, 204);
    }),
  );
  return me;
}

/**
 * The accounts' HTTP routes: `auth` under /api/auth, `me` under /api/me. `serviceOf` opens the
 * database for a request, or gives null when there is none (503). Changes are accepted only from
 * the app's own pages (`Origin`, 403), and signing up or in is limited per client address (429).
 */
export function accountRoutes(
  serviceOf: ServiceOf,
  statsOf: StatsOf = () => null,
): { auth: Routes; me: Routes } {
  return { auth: authRoutes(serviceOf), me: meRoutes(serviceOf, statsOf) };
}
