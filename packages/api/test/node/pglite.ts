import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { fileURLToPath } from 'node:url';
import type { Database } from '../../src/db';
import { schema } from '../../src/db';

const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

/** A fresh database in memory with every migration applied, as CD applies them to Neon. */
export async function freshDatabase(): Promise<{ db: Database; close: () => Promise<void> }> {
  const client = new PGlite();
  const db = drizzle(client, { schema });
  await migrate(db, { migrationsFolder: MIGRATIONS });
  return { db, close: () => client.close() };
}
