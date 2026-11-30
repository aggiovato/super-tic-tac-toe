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
  /** Brevo's key for the accounts' emails (a secret); without it, links go to the console. */
  readonly BREVO_API_KEY?: string;
  /** The app's address in this environment, the one origin passkeys and changes are taken from. */
  readonly APP_ORIGIN?: string;
  /** A PR preview's addresses (its version aliases on workers.dev), as a regular expression. */
  readonly APP_ORIGIN_PATTERN?: string;
  /** Requests to sign up or in per client address and minute. */
  readonly AUTH_REQUESTS: RateLimit;
}

declare namespace Cloudflare {
  interface Env {
    readonly GAME_ROOMS: DurableObjectNamespace<
      import('./durable-objects/game-room.durable-object').GameRoom
    >;
    readonly ROOM_REQUESTS: RateLimit;
    readonly HYPERDRIVE?: Hyperdrive;
    readonly DATABASE_URL?: string;
    readonly BREVO_API_KEY?: string;
    readonly APP_ORIGIN?: string;
    readonly APP_ORIGIN_PATTERN?: string;
    readonly AUTH_REQUESTS: RateLimit;
  }
}
