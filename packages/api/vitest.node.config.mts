import { defineConfig } from 'vitest/config';

// The accounts' Postgres repository runs in Node against PGlite (Postgres in WebAssembly, in
// memory) with the real migrations: the Workers runtime cannot host PGlite. Everything else of
// the API runs in the Workers runtime (vitest.config.mts).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['test/node/**/*.spec.ts'], environment: 'node' },
});
