// The migrations check on the real schema, and on a probe schema with one column more (written into
// the API's source tree, always removed), so a check that stops biting fails here.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { pendingMigration } from './check-migrations.mjs';

const PROBE = 'packages/api/src/db/schema.probe.ts';

describe('the migrations check', () => {
  afterEach(() => rmSync(PROBE, { force: true }));

  it('passes on the schema as it is', () => {
    expect(pendingMigration()).toBeNull();
  }, 60_000);

  it('reports a schema change no migration carries', () => {
    const schema = readFileSync('packages/api/src/db/schema.ts', 'utf8');
    writeFileSync(
      PROBE,
      schema.replace(
        "    createdAt: at('created_at').notNull(),\n  },\n  (table) => [\n    uniqueIndex('users_alias_key')",
        "    createdAt: at('created_at').notNull(),\n    nickname: text('nickname'),\n  },\n  (table) => [\n    uniqueIndex('users_alias_key')",
      ),
    );
    expect(readFileSync(PROBE, 'utf8')).toContain("text('nickname')");
    expect(pendingMigration({ schema: PROBE })).toMatch(/ADD COLUMN "nickname" text/);
  }, 60_000);
});
