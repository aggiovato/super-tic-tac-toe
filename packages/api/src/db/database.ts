import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import type * as schema from './schema';

/**
 * The accounts' database as the repositories use it: any Drizzle Postgres driver over the schema
 * (postgres.js through Hyperdrive in the Worker, PGlite in the tests).
 */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
