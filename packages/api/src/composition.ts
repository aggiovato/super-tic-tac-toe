import { databaseOf } from './db';
import { BrevoMailer, ConsoleMailer } from './email';
import type { SeatPlayer } from './models';
import { logError } from './observability';
import {
  PostgresAccountRepository,
  PostgresResultRepository,
  type ResultRepository,
} from './repositories';
import { webAuthn } from './security';
import { type AccountServices, AuthService, ProfileService, StatsService } from './services';

/*
 * The composition root: the one place that reads the Worker's bindings and builds what runs on
 * them. Controllers and the Durable Object ask here for their services and never construct a
 * repository, a database or a mailer themselves; a test passes its own instead.
 */

/**
 * The accounts' services for one request, all on one database connection: null without a
 * database. Links go out through Brevo, or to the console without its key (wrangler dev).
 */
export function accountServicesOf(env: Env): AccountServices | null {
  const db = databaseOf(env);
  if (!db) {
    return null;
  }
  const accounts = new PostgresAccountRepository(db);
  const mailer = env.BREVO_API_KEY ? new BrevoMailer(env.BREVO_API_KEY) : new ConsoleMailer();
  return {
    auth: new AuthService(accounts, webAuthn, mailer),
    profile: new ProfileService(accounts),
    stats: new StatsService(new PostgresResultRepository(db), accounts),
  };
}

/** Where a room writes its verified results: the accounts' database, or null without one. */
export function resultsOf(env: Env): ResultRepository | null {
  const db = databaseOf(env);
  return db ? new PostgresResultRepository(db) : null;
}

/**
 * The account behind a session token, to take a room's seat with: none for a guest, and none
 * when the database is out of reach (a room never waits for the accounts).
 */
export async function seatPlayerOf(
  env: Env,
  token: string | undefined,
): Promise<SeatPlayer | null> {
  const services = token ? accountServicesOf(env) : null;
  if (!token || !services) {
    return null;
  }
  try {
    const found = await services.auth.session(token);
    return found ? { userId: found.me.id, alias: found.me.alias } : null;
  } catch (error) {
    logError('room-seat-as-guest', error);
    return null;
  }
}
