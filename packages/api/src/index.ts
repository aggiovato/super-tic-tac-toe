import { AUTH_PATH, GAME_ROOMS_PATH, ME_PATH } from '@protocol';
import { Hono } from 'hono';
import { accountRoutes } from './controllers/accounts.controller';
import { gameRoomsController } from './controllers/game-rooms.controller';
import { connect } from './db';
import { GameRoom } from './durable-objects/game-room.durable-object';
import { BrevoMailer, ConsoleMailer } from './email/brevo-mailer';
import { PostgresAccountRepository } from './repositories/postgres/account.postgres-repository';
import { webAuthn } from './security/passkeys';
import { AccountService } from './services/account.service';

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

const app = new Hono<{ Bindings: Env }>();
// For whoever needs to know the Worker is up (the e2e servers, a deploy check).
app.get('/api/health', (c) => c.text('ok'));
app.route(GAME_ROOMS_PATH, gameRoomsController);
const accounts = accountRoutes((env) => accountsOf(env as Env));
app.route(AUTH_PATH, accounts.auth);
app.route(ME_PATH, accounts.me);

export default app;
