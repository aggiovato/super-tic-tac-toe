// Fails when the accounts' schema (packages/api/src/db/schema.ts) has changes no migration in
// packages/api/drizzle/ carries: someone edited the schema and forgot `task db:generate`. It asks
// drizzle-kit for the migration it would write, into a scratch copy of the migrations, and reports
// its SQL if there is one. Run by `npm run lint`.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const API = resolve(fileURLToPath(new URL('../packages/api', import.meta.url)));

/**
 * The SQL of the migration the schema still needs, or null when the migrations are up to date.
 * `schema` and `migrations` default to the API's; the spec points `schema` at a probe.
 */
export function pendingMigration({
  schema = join(API, 'src/db/schema.ts'),
  migrations = join(API, 'drizzle'),
} = {}) {
  // Inside the package, so the schema's imports (drizzle-orm) resolve; ignored by git.
  const scratch = mkdtempSync(join(API, '.migration-check-'));
  try {
    cpSync(migrations, scratch, { recursive: true });
    // drizzle-kit runs in the package: the schema's path absolute, the output's relative (it puts
    // `./` before it).
    const schemaPath = resolve(schema);
    const before = new Set(readdirSync(scratch));
    const run = spawnSync(
      'npx',
      [
        'drizzle-kit',
        'generate',
        '--dialect=postgresql',
        `--schema=${schemaPath}`,
        `--out=${basename(scratch)}`,
        '--name=pending',
      ],
      // No terminal: a question (a rename or a drop?) ends the run instead of waiting for an answer.
      { cwd: API, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    const added = readdirSync(scratch).filter((name) => name.endsWith('.sql') && !before.has(name));
    if (added.length > 0) {
      return readFileSync(join(scratch, added[0]), 'utf8');
    }
    // drizzle-kit may fail and still exit 0: only its own word says the schema is up to date.
    if (run.status !== 0 || !/No schema changes/i.test(run.stdout)) {
      throw new Error(`drizzle-kit generate did not run:\n${run.stdout}${run.stderr}`);
    }
    return null;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sql = pendingMigration();
  if (sql) {
    console.error(
      "The accounts' schema has changes no migration carries; run `task db:generate` and commit " +
        `the new file in packages/api/drizzle/. It would contain:\n\n${sql}`,
    );
    process.exit(1);
  }
  console.log('Migrations match the schema.');
}
