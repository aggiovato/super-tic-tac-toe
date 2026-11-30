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
