import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  index,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

/*
 * The accounts' database (Neon Postgres): who has an account, how they sign in, their sessions and
 * the results of their games. Rooms stay in their Durable Objects; a finished online game is
 * written here as a result. Changing a table means a new migration (`npm run db:generate`).
 */

const at = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

/** A person with an account. Deleting it removes the row; their results stay without a user. */
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    /** As the person typed it; unique without regard to case (`alias_key`). */
    alias: text('alias').notNull(),
    aliasKey: text('alias_key').notNull(),
    /** Lowercased; verified by the email link that created the account. */
    email: text('email').notNull(),
    createdAt: at('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('users_alias_key').on(table.aliasKey),
    uniqueIndex('users_email').on(table.email),
  ],
);

/** A passkey (WebAuthn credential) registered to an account. */
export const passkeys = pgTable(
  'passkeys',
  {
    /** The credential id, base64url. */
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    publicKey: text('public_key').notNull(),
    counter: bigint('counter', { mode: 'number' }).notNull(),
    /** How the authenticator is reached (`internal`, `hybrid`…), comma separated. */
    transports: text('transports').notNull().default(''),
    createdAt: at('created_at').notNull(),
    lastUsedAt: at('last_used_at'),
  },
  (table) => [index('passkeys_user').on(table.userId)],
);

/** A sign-in or verification link sent by email: only its hash, used once, short-lived. */
export const emailLinks = pgTable(
  'email_links',
  {
    tokenHash: text('token_hash').primaryKey(),
    email: text('email').notNull(),
    purpose: text('purpose').notNull(),
    expiresAt: at('expires_at').notNull(),
    usedAt: at('used_at'),
  },
  (table) => [
    index('email_links_email').on(table.email),
    check('email_links_purpose', sql`${table.purpose} in ('sign-in', 'sign-up')`),
  ],
);

/** A signed-in device: the cookie's token, stored as its hash, renewed while in use. */
export const sessions = pgTable(
  'sessions',
  {
    tokenHash: text('token_hash').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    createdAt: at('created_at').notNull(),
    expiresAt: at('expires_at').notNull(),
  },
  (table) => [index('sessions_user').on(table.userId)],
);

/**
 * One finished game, written once and never changed: stats today and points later are derived
 * from these rows. `source` is `online` (a room saw every move: verified) or `import` (a game this
 * device kept before the account, unverified). A side's user is null for the computer, a guest or a
 * deleted account.
 */
export const gameResults = pgTable(
  'game_results',
  {
    id: uuid('id').primaryKey(),
    gameId: text('game_id').notNull(),
    variant: text('variant').notNull().default(''),
    source: text('source').notNull(),
    /** The room and its game number (online), or the device's record id (import): never twice. */
    origin: text('origin').notNull(),
    user0: uuid('user_0').references(() => users.id, { onDelete: 'set null' }),
    user1: uuid('user_1').references(() => users.id, { onDelete: 'set null' }),
    /** Who played side 1 when it was not a person with an account here: `computer:<level>`, `guest`. */
    seat1: text('seat_1'),
    /** 0 or 1 won, or null for a draw. */
    winner: smallint('winner'),
    moves: integer('moves').notNull(),
    finishedAt: at('finished_at').notNull(),
  },
  (table) => [
    uniqueIndex('game_results_origin').on(table.source, table.origin),
    index('game_results_user_0').on(table.user0, table.finishedAt),
    index('game_results_user_1').on(table.user1, table.finishedAt),
    check('game_results_source', sql`${table.source} in ('online', 'import')`),
    check('game_results_winner', sql`${table.winner} is null or ${table.winner} in (0, 1)`),
  ],
);
