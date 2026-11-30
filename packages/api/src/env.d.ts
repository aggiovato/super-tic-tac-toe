// The API Worker's bindings (wrangler.jsonc), for the Worker and for the tests (`cloudflare:test`).
interface Env {
  readonly GAME_ROOMS: DurableObjectNamespace<
    import('./durable-objects/game-room.durable-object').GameRoom
  >;
  /** Rooms created and joined per client address and minute. */
  readonly ROOM_REQUESTS: RateLimit;
  /**
   * The accounts' database (Neon) through Hyperdrive, in production and pre. A PR's preview has
   * none: it gets its own Neon branch's connection string as DATABASE_URL.
   */
  readonly HYPERDRIVE?: Hyperdrive;
  readonly DATABASE_URL?: string;
}

declare namespace Cloudflare {
  interface Env {
    readonly GAME_ROOMS: DurableObjectNamespace<
      import('./durable-objects/game-room.durable-object').GameRoom
    >;
    readonly ROOM_REQUESTS: RateLimit;
    readonly HYPERDRIVE?: Hyperdrive;
    readonly DATABASE_URL?: string;
  }
}
