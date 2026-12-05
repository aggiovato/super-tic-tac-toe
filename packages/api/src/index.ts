import { AUTH_PATH, GAME_ROOMS_PATH, ME_PATH } from '@protocol';
import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { accountServicesOf, seatPlayerOf } from './composition';
import { accountRoutes, gameRoomsRoutes } from './controllers';
import { GameRoom } from './durable-objects';

// The Worker's entry: the controllers under /api, and the Durable Object class wrangler binds.
// What they run on is built in `composition.ts`.
export { GameRoom };

const app = new Hono<{ Bindings: Env }>();
// For whoever needs to know the Worker is up (the e2e servers, a deploy check).
app.get('/api/health', (c) => c.text('ok'));
app.route(
  GAME_ROOMS_PATH,
  gameRoomsRoutes((c) => seatPlayerOf(c.env, getCookie(c, 'session', 'host'))),
);
const accounts = accountRoutes((env) => accountServicesOf(env as Env));
app.route(AUTH_PATH, accounts.auth);
app.route(ME_PATH, accounts.me);

export default app;
