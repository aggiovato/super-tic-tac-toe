// The accounts' database: its schema (the migrations in drizzle/ are generated from it), the
// type the repositories take and the connection the Worker opens.
export { connect, databaseOf, type DatabaseBindings } from './connect';
export type { Database } from './database';
export * as schema from './schema';
