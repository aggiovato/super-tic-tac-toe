import { defineConfig } from 'drizzle-kit';

// drizzle-kit runs this in Node; the package compiles with the Workers runtime's types, so the one
// Node global it reads is declared here.
declare const process: { env: Record<string, string | undefined> };

// Migrations are SQL files generated from the schema (`npm run db:generate`), versioned and applied
// in order by `npm run db:migrate` against DATABASE_URL (CD, per environment; locally, Podman).
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env['DATABASE_URL'] ?? '' },
});
