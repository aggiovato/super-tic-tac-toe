import { AUTH_PATH, GAME_ROOMS_PATH, ME_PATH } from '@protocol';
import { type Context, Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { accountRoutes } from './controllers/accounts.controller';
import { gameRoomsRoutes } from './controllers/game-rooms.controller';
import { connect } from './db';
import type { SeatPlayer } from './models';
import { GameRoom } from './durable-objects/game-room.durable-object';
import { BrevoMailer, ConsoleMailer } from './email/brevo-mailer';
import { PostgresAccountRepository } from './repositories/postgres/account.postgres-repository';
import { webAuthn } from './security/passkeys';
import { AccountService } from './services/account.service';
import { StatsService } from './services/stats.service';
import { PostgresResultRepository } from './repositories/postgres/result.postgres-repository';

// The Worker's entry: the controllers under /api, and the Durable Object class wrangler binds.
export { GameRoom };

/**
 * The accounts' service for one request: the database through Hyperdrive (production, pre) or a
 * PR's own branch (DATABASE_URL); none, and the accounts answer 503. Links go out through Brevo,
 * or to the console without its key (wrangler dev).
 */
function accountsOf(env: Env): AccountService | null {
  const url = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;
  if (!url) {
    return null;
  }
  const mailer = env.BREVO_API_KEY ? new BrevoMailer(env.BREVO_API_KEY) : new ConsoleMailer();
  return new AccountService(new PostgresAccountRepository(connect(url)), webAuthn, mailer);
}

/**
 * The account behind a request's session cookie, to take a room's seat with: none for a guest,
 * and none when the database is out of reach (the room never waits for the accounts).
 */
async function playerOf(c: Context<{ Bindings: Env }>): Promise<SeatPlayer | null> {
  const token = getCookie(c, 'session', 'host');
  const accounts = token ? accountsOf(c.env) : null;
  if (!token || !accounts) {
    return null;
  }
  try {
    const found = await accounts.session(token);
    return found ? { userId: found.me.id, alias: found.me.alias } : null;
  } catch (error) {
    console.error('A room was joined as a guest: the accounts could not be reached.', error);
    return null;
  }
}

/** The accounts' stats for one request, on the same database; none without one. */
function statsOf(env: Env): StatsService | null {
  const url = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;
  if (!url) {
    return null;
  }
  const db = connect(url);
  return new StatsService(new PostgresResultRepository(db), new PostgresAccountRepository(db));
}

const app = new Hono<{ Bindings: Env }>();
// For whoever needs to know the Worker is up (the e2e servers, a deploy check).
app.get('/api/health', (c) => c.text('ok'));
app.route(GAME_ROOMS_PATH, gameRoomsRoutes(playerOf));
const accounts = accountRoutes(
  (env) => accountsOf(env as Env),
  (env) => statsOf(env as Env),
);
app.route(AUTH_PATH, accounts.auth);
app.route(ME_PATH, accounts.me);

export default app;
