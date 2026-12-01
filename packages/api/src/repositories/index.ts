// The repositories: a room's (the Durable Object's SQLite, or memory) and the accounts' (Postgres,
// or memory), each a contract with its implementations.
export { MemoryGameRoomRepository } from './memory/game-room.memory-repository';
export type { GameRoomRepository } from './game-room.repository';
export { SqliteGameRoomRepository } from './sqlite/game-room.sqlite-repository';
export type { AccountRepository } from './account.repository';
export { MemoryAccountRepository } from './memory/account.memory-repository';
export { PostgresAccountRepository } from './postgres/account.postgres-repository';
export type { ResultRepository } from './result.repository';
export { MemoryResultRepository } from './memory/result.memory-repository';
export { PostgresResultRepository } from './postgres/result.postgres-repository';
