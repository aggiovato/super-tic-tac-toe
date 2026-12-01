---
paths:
  - 'packages/api/**'
---

# The API Worker (phase 6)

`packages/api` (`super3t-api`): online rooms by invitation, Hono on Cloudflare Workers, one
`GameRoom` Durable Object per room. Its own Worker (`super-3t-api`, `packages/api/wrangler.jsonc`),
apart from the app's, because Cloudflare gives no preview URLs to a Worker holding a Durable Object.
It has no public address (`workers_dev` and `preview_urls` off): the app's Worker (`edge/index.ts`)
passes `/api/*` to it through a service binding. Environments: the top level is `super-3t-api`
(production), `--env pre` is `super-3t-api-pre` (main) and `--env preview --name super-3t-api-pr-N`
is a PR's own, deleted when it closes (`cleanup.yml`). Each declares its Durable Object, migration
and rate limit again (they are not inherited). CD deploys it before the app (`deploy-api.yml`).

## Structure

Names say _game_ room (`GameRoom`, `GameRoomService`, `GAME_ROOMS`): `Room` alone reads like Android's
persistence library and says nothing of what the room is for.

Layered, one aggregate (the room); dependencies point inward: controllers and the Durable Object
call the service, the service uses the domain and the repository contract.

| Path                                              | Layer           | Responsibility                                                                          |
| ------------------------------------------------- | --------------- | --------------------------------------------------------------------------------------- |
| `src/index.ts`                                    | Entry           | Mounts the controllers under `/api`; exports the Durable Object class                   |
| `src/controllers/game-rooms.controller.ts`        | Controller      | HTTP: checks the input (`@catalog`), calls the room (RPC) or forwards the socket        |
| `src/durable-objects/game-room.durable-object.ts` | Transport       | Sockets (hibernatable), broadcast, the expiry alarm; delegates to the service           |
| `src/services/game-room.service.ts`               | Service         | Use cases: create, join, `seatOf`, play, rematch, view, expire (clock injected)         |
| `src/domain/game-room-rules.ts`                   | Domain          | Pure rules: `judgeMove`, `nextGame`, `gameRoomView` (no storage, clock or socket)       |
| `src/repositories/game-room.repository.ts`        | Repository      | The contract: setup, seats by token hash, games, moves, score, touch, wipe              |
| `src/repositories/sqlite/`, `memory/`             | Implementations | The Durable Object's SQLite (production); memory (service tests)                        |
| `src/models/`                                     | Models          | `game-room.model.ts` (setup, rows, score, join outcome), `protocol.model.ts` (messages) |
| `src/protocol/parse.ts`                           | Input           | Reads a client message, or refuses it                                                   |
| `src/security/tokens.ts`                          | Security        | Seat tokens (random, sent once) and their SHA-256 (what is stored)                      |

A rule about what a move may do goes to the domain with a unit test; a new use case to the service
with a test on the memory repository; a new query to the repository contract and both
implementations, with the contract spec. Phase 7's Postgres (Neon) adds implementations, not layers.

## Protocol

Its types live in `@protocol` (`packages/game-core/src/protocol/`), shared with the app
(`@online`), so both ends compile against the same messages; `src/models/` re-exports them.
`GET /api/health` answers `ok` (the e2e servers wait on it).

- **Create / join**: `POST /api/game-rooms {gameId, variant?}` checks the game against `@catalog` and
  reads the variant with it; the creator gets seat 0 and its token. `POST /api/game-rooms/:id/join` gives
  seat 1 once (`409 full`, `404` for an unknown id).
- **Socket**: `GET /api/game-rooms/:id/socket?token=…` with a WebSocket upgrade; the token names the seat.
  Every change sends each player the whole `GameRoomState` (game, symbols, moves, revision, result,
  score, seats taken and online, `you`).
- **Move**: `{type: 'move', commandId, expectedRevision, move}`. Judged with the game's own engine:
  `waiting` (no guest yet), `game-over`, `stale` (another move came first), `not-your-turn`,
  `illegal`. The sender gets `ack` (with the revision) or `refused`. A move is stored once: unique by
  game and revision and by `commandId`; a retried command gets the same `ack` again. The room
  stores the move as the engine stored it (`MoveVerdict.move`), never the client's message as sent.
- **Who may move**: the player to move, or whoever the game's `mayMove` says (both, while Ship
  Sink's fleets are placed). In such a game a move made on an older revision is still taken while
  its player may move. A move made in the other player's name (`moverOf`: a placement naming them)
  is `not-your-turn`.
- **Hidden information** (`GameRules.hidden`, Ship Sink): each seat's state carries only its view
  of the moves (`redact`): its own fleet, the rival's placement as a fact, every shot with its
  outcome, a sunk ship's placement; the whole fleets once the game is over. `revision` still counts
  every move. Tests prove no message to a seat carries the rival's fleet before the end.
- **Chat**: `{type: 'say', clientId, text}`. The text, by `cleanChatText` (`@protocol`, the same
  rule the app checks before sending), loses control characters and the invisible
  format ones that hide or reorder text (direction overrides, zero widths; the zero-width joiner
  and emoji tags stay), line and paragraph separators become line breaks (two at most in a row),
  and it is trimmed. Empty, or past `CHAT_MAX` (280) characters, it comes back as
  `{type: 'unsaid', clientId, reason: 'invalid'}`. Stored once per seat and `clientId` (each seat
  has its own ids) in the room's `chat` table, keeping the last `CHAT_KEPT` (200); a fresh message
  goes to every socket as `{type: 'said', message}` (its writer's too: that is its
  acknowledgement), a retry back to its writer only and without spending the chat budget
  (`GameRoomService.say(seat, message, spend)` decides all three in one step; the Durable Object
  passes the socket's budget as `spend`). A
  connecting socket gets `{type: 'chat', messages}` (the whole kept conversation). Saying keeps the
  room alive; a room already gone keeps nothing. A socket's chat budget (`ChatBudget`: 5 in a burst,
  then one every 2 s) refuses the excess as `unsaid` with `too-fast` and keeps the socket. A retry of
  a message older than the kept conversation would be stored again (a client never falls that far
  behind). Plain text: never moderated, never rendered as HTML.
- **Rematch**: `{type: 'rematch', game}` starts the next game once `game` is over, symbols swapped;
  a second request for the same game is ignored. **Sync**: `{type: 'sync'}` sends the state again.
- **TTL**: any join, move, rematch or chat message pushes an alarm a week ahead; a room left alone
  deletes itself.

## Accounts' database (phase 9)

Accounts live in Neon Postgres, reached through Drizzle (`drizzle-orm`) with postgres.js
(`connect(url)` in `src/db/`; Hyperdrive's connection string in production and pre, once wired).
Rooms stay in their Durable Objects; a finished online game will be written here as a result.

- **Schema** (`src/db/schema.ts`): `users` (unique `alias_key`, NFKC and lowercase, and lowercased
  `email`), `passkeys`, `email_links` (token hash, purpose, expiry, used once), `sessions` (token
  hash, renewable expiry) and `game_results` (immutable: game, variant, `source` `online` or
  `import`, `origin` unique per source, each side's user or null, side 1's kind when not a user,
  winner, moves, time). Deleting a user cascades to passkeys and sessions and sets their results'
  side to null.
- **Migrations**: SQL in `drizzle/`, generated from the schema (`task db:generate`, never written
  by hand) and applied in order by `npm run db:migrate --workspace super3t-api` against
  `DATABASE_URL` (CD per environment, once wired). A schema change is a new migration.
- **Repository**: `AccountRepository` (users and sessions; times in ms as everywhere), with
  `PostgresAccountRepository` (Drizzle; a unique violation, 23505, read whichever driver raised it)
  and `MemoryAccountRepository` for service tests. Uniqueness keys come from `domain/alias.ts`.
- **Changing it**, one migration per change:
  1. Edit `src/db/schema.ts`, then `task db:generate` writes `drizzle/NNNN_<name>.sql` and its
     snapshot (`drizzle/meta/`). A rename is asked about (rename, or drop and add, which loses data).
     Review the SQL in the PR; never write or edit a generated file by hand.
  2. A change to the data, not the shape (filling a new column…):
     `npx drizzle-kit generate --custom --name <name>` in `packages/api` makes an empty numbered
     SQL file to write it in.
  3. `npm run lint` fails while the schema has a change no migration carries
     (`scripts/check-migrations.mjs`); `task check` applies every migration to PGlite (the contract
     spec); `task db:dev` to a real Postgres.
  4. CD applies the pending ones in order before deploying the Worker (a PR's branch, pre on merge,
     production on release). Drizzle records each in `drizzle.__drizzle_migrations`, so it runs
     once. There are no down migrations: a wrong one is fixed by the next.
  5. The previous Worker runs on the new shape for a moment: every migration keeps it working. Add
     columns nullable or with a default; remove or rename in two releases (the code stops using it,
     then a migration drops it).
- **Locally**: `task db:dev` starts Postgres 17 in Podman on port 54329 (clear of a system one) and
  migrates it; `task db:stop` removes it.

## Accounts' API (phase 9)

`accountRoutes` (`src/controllers/accounts.controller.ts`) mounts `/api/auth` and `/api/me`;
`AccountService` (`src/services/account.service.ts`) holds the use cases on `AccountRepository`,
`PasskeyCeremonies` (`src/security/passkeys.ts`, the only file that knows `@simplewebauthn/server`)
and a `Mailer` (`src/email/`: `BrevoMailer`, or `ConsoleMailer` without `BREVO_API_KEY`). Types and
the alias and email rules both ends keep live in `@protocol` (`account.model.ts`, `isAlias`,
`isEmailAddress`).

| Route                                                  | Does                                                                                                                                                                       |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/auth/register/options` `{alias, email}`     | Checks both are valid and free (400, 409), then WebAuthn creation options and a `challengeId`                                                                              |
| `POST /api/auth/register` `{challengeId, response}`    | Verifies the new passkey, creates the account, opens a session                                                                                                             |
| `POST /api/auth/sign-in/options`                       | Request options for any passkey of the site (discoverable)                                                                                                                 |
| `POST /api/auth/sign-in` `{challengeId, response}`     | Verifies the passkey (401 if unknown or not verified), opens a session                                                                                                     |
| `POST /api/auth/link` `{email, purpose, alias?, lang}` | Emails a link (`sign-up` needs a free alias and email; `sign-in` answers 202 either way, sending only to an account's email)                                               |
| `POST /api/auth/link/open` `{token}`                   | Uses the link once (410 if used or expired): creates the account or signs in; the email is verified                                                                        |
| `POST /api/auth/sign-out`                              | Ends the session, clears the cookie                                                                                                                                        |
| `GET /api/me`                                          | The account (`Me`), or `{ me: null }` for a guest (no 401: the app asks on every start); renews the cookie once half its 30 days are gone                                  |
| `PATCH /api/me` `{alias?, avatar?}` / `DELETE /api/me` | Changes the alias, the avatar (one of `@protocol`'s `AVATARS`, else 400 `invalid-avatar`), or both / deletes the account (sessions and passkeys go; results keep the game) |

- **Session**: the cookie `__Host-session` (HttpOnly, Secure, SameSite=Lax, Path=/), a random
  token whose SHA-256 is what `sessions` keeps; 30 days, renewed when under 15.
- **Challenges** (`auth_challenges`) last 5 minutes and are taken once; **links** 15 minutes, once
  (`takeEmailLink` is one `UPDATE … RETURNING`), to `<origin>/account/link?token=…`.
- **Origin**: every `/api/auth` request and every change to `/api/me` must come from the app
  (`relyingPartyOf`, `src/security/origins.ts`): `APP_ORIGIN` (production, pre),
  `APP_ORIGIN_PATTERN` (PR previews, `pr-N-super-3t.*.workers.dev`) or localhost; 403 otherwise.
  The origin is what passkeys are verified against and its host their RP ID.
- **Limits**: `AUTH_REQUESTS`, 10 requests per client address and minute on `/api/auth` (429).
- **No database** (no Hyperdrive or `DATABASE_URL`): 503. Locally, `task db:dev` and `task api:dev`;
  links print in the Worker's log.
- **Errors** are `{ error: AccountError }` with 400, 401, 403, 409, 410, 429 or 503.
- CD gives each Worker `BREVO_API_KEY` as a secret (`deploy-api.yml`). The sender is
  `Super 3T <no-reply@aggiovato.dev>`, authenticated in Brevo.

## Identity in rooms and verified results (phase 9)

- Creating or joining a room reads the session cookie (`playerOf` in `src/index.ts`, handed to
  `gameRoomsRoutes`): signed in, the seat keeps its account (`SeatPlayer`: user id and alias, the
  room's `seats` table, columns added in place to rooms made before); a guest, or accounts out of
  reach, take it with none. Every state names each seat's `alias` (`SeatView.alias`, null for a
  guest).
- Once a move ends a game an account played, the Durable Object writes its verified result
  (`finishedGame` → `verifiedResultOf` → `PostgresResultRepository.record`) after broadcasting
  the move, under `waitUntil`: source `online`, origin `<room id>#<game>` (a retried write is a
  no-op), each seat's account or null, side 1 `guest` when no account held it, the winning seat.
  A failure is logged; the room never depends on the database.
- `ResultRepository` (`record`, `resultsOf`) on Postgres and memory, with its contract spec on
  PGlite (`test/node/result-repository.contract.spec.ts`).

## Limits and heartbeat

- `ROOM_REQUESTS` (a rate-limit binding): 20 `POST`s (create or join) per client address
  (`cf-connecting-ip`, kept through the binding) and minute; past it `429 too-many`.
- A socket's message budget (`MessageBudget`, `src/security/limits.ts`): a burst of 20, then 4 a
  second; a flood is closed with 1008. A seat holds at most 4 sockets; a fifth upgrade gets 429.
  Messages are at most 4 KiB (`parse.ts`).
- Heartbeat (`@protocol`): the client sends `ping` every 20 s and the room answers `pong` by
  auto-response, without waking. A client that hears nothing for 50 s reconnects. While sockets
  are open the room's alarm also sweeps every 30 s and closes those silent for 50 s (a lost network
  sends no close), so the other player sees them go.

## Tests

`npm run test:api` (in `task unit`): typecheck, then Vitest inside the Workers runtime
(`@cloudflare/vitest-plugin`, storage isolated per test):

- `test/game-rooms.spec.ts`: real sockets through every protocol rule (eviction and expiry
  included), and a Ship Sink room where both place at once and nothing seat 1 hears holds X's fleet;
- `test/services/game-room.service.spec.ts`: the use cases on the memory repository, with a test clock;
- `test/repositories/game-room-repository.contract.spec.ts`: the same contract run on memory and on the
  Durable Object's real SQLite, so service tests use a repository that behaves like production;
- `test/domain/game-room-rules.spec.ts`: the pure rules for every game of the catalog, Ship Sink's
  placements at once, moves in the other's name, stored moves and each seat's view;
- `test/protocol.spec.ts`: what a client may send.
- `test/services/account.service.spec.ts`: the accounts' use cases on memory, faked passkey answers,
  a mailbox and a test clock (`test/support/accounts.ts`);
- `test/accounts.spec.ts`: the accounts' routes (cookie, origin, limits, 503) and their mount in
  the Worker.

`test/node/` runs in Node (`npm run test:node`, part of `npm run test`; `vitest.node.config.mts`,
its own `tsconfig.json` with Node's types): `account-repository.contract.spec.ts` runs the accounts'
contract on memory and on Postgres, PGlite (Postgres in WebAssembly, in memory) with every
migration applied (`test/node/pglite.ts`), so the memory repository behaves like Neon. The Workers
runtime cannot host PGlite. Node tests import the repositories from their files, not the index (it
brings the SQLite one, which needs the Workers types).

`task api:dev` runs the Worker locally with `wrangler dev`.
