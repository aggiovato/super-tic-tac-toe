// The repositories: one contract per store (`<name>.repository.ts`), each with the implementation
// it runs on (`postgres/` for the accounts' database, `sqlite/` for a room's own storage) and one in
// `memory/` for the tests, held to the same contract spec.
//
// | Contract             | Runs on  | Holds                                              |
// | -------------------- | -------- | -------------------------------------------------- |
// | AccountRepository    | Postgres | accounts, passkeys, sessions, challenges, links    |
// | ResultRepository     | Postgres | finished games, by account                         |
// | GameRoomRepository   | SQLite   | a room: seats, games, moves, chat                  |
// | ResultOutbox         | SQLite   | a room's verified results on their way to Postgres |
export type { AccountRepository } from './account.repository';
export { PostgresAccountRepository } from './postgres/account.postgres-repository';
export { MemoryAccountRepository } from './memory/account.memory-repository';

export { ResultRejected, type ResultRepository } from './result.repository';
export { PostgresResultRepository } from './postgres/result.postgres-repository';
export { MemoryResultRepository } from './memory/result.memory-repository';

export type { GameRoomRepository } from './game-room.repository';
export { SqliteGameRoomRepository } from './sqlite/game-room.sqlite-repository';
export { MemoryGameRoomRepository } from './memory/game-room.memory-repository';

export type { PendingResult, ResultOutbox } from './result-outbox.repository';
export { SqliteResultOutbox } from './sqlite/result-outbox.sqlite-repository';
export { MemoryResultOutbox } from './memory/result-outbox.memory-repository';
