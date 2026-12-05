import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import type { Database } from './database';
import * as schema from './schema';

/**
 * The database for one request, from a connection string (Hyperdrive's in production and pre, a
 * Neon branch's for a PR preview). Hyperdrive pools the real connections, so a few per request are
 * enough; the type lookup is skipped, as every column type is known.
 */
export function connect(url: string): Database {
  // An unreachable database gives up in seconds (the routes answer 503), never holds a request.
  return drizzle(postgres(url, { max: 5, fetch_types: false, connect_timeout: 5 }), { schema });
}

/** The bindings the accounts' database comes from: Hyperdrive, or a PR preview's own branch. */
export interface DatabaseBindings {
  readonly HYPERDRIVE?: { readonly connectionString: string };
  readonly DATABASE_URL?: string;
}

/**
 * The accounts' database for this environment: Hyperdrive in production and pre, a PR preview's
 * own Neon branch (DATABASE_URL), or null where there is none (local play: rooms work, accounts
 * answer 503). The one place that reads where the database is.
 */
export function databaseOf(env: DatabaseBindings): Database | null {
  const url = env.HYPERDRIVE?.connectionString ?? env.DATABASE_URL;
  return url ? connect(url) : null;
}
