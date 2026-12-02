import { gameById, isGameId } from '@catalog';
import { ROOM_TOKEN_HEADER } from '@protocol';
import { type Context, Hono } from 'hono';
import type { SeatPlayer } from '../models';
import { clientKey } from '../security/limits';

/** A room's Durable Object, or null for an id that is not one of ours. */
function roomOf(env: Env, id: string) {
  try {
    return env.GAME_ROOMS.get(env.GAME_ROOMS.idFromString(id));
  } catch {
    return null;
  }
}

/** The account a request comes from, when signed in: who takes the seat. */
export type PlayerOf = (c: Context<{ Bindings: Env }>) => Promise<SeatPlayer | null>;

/**
 * The rooms' HTTP controller, under `/api/game-rooms`: it checks the input and calls the room. A
 * seat created or joined signed in carries its player's account (`playerOf`); a guest's none.
 */
export function gameRoomsRoutes(playerOf: PlayerOf = () => Promise.resolve(null)) {
  const gameRoomsController = new Hono<{ Bindings: Env }>();

  // Creating and joining are limited per client address: a few a minute is plenty for people.
  gameRoomsController.post('*', async (c, next) => {
    const { success } = await c.env.ROOM_REQUESTS.limit({ key: clientKey(c.req.raw) });
    if (!success) {
      return c.json({ error: 'too-many' }, 429);
    }
    return next();
  });

  /**
   * Creates a private room for a game of the catalog that is played online (and a variant it
   * offers): the creator gets seat 0 and its token, and shares the room's id as the invitation.
   */
  gameRoomsController.post('/', async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    const { gameId, variant } = (body ?? {}) as { gameId?: unknown; variant?: unknown };
    if (!isGameId(gameId)) {
      return c.json({ error: 'unknown-game' }, 400);
    }
    const game = gameById(gameId);
    // A game not offered online yet (Ship Sink, until each seat is sent only its own view).
    if (!game.online) {
      return c.json({ error: 'not-online' }, 400);
    }
    const id = c.env.GAME_ROOMS.newUniqueId();
    const token = await c.env.GAME_ROOMS.get(id).create(
      {
        gameId,
        variant: game.variantOf(typeof variant === 'string' ? variant : undefined),
        rulesVersion: game.rulesVersion,
      },
      await playerOf(c),
    );
    return c.json({ roomId: id.toString(), seat: 0, token }, 201);
  });

  /** Takes the guest's seat through the invitation, once. */
  gameRoomsController.post('/:id/join', async (c) => {
    const room = roomOf(c.env, c.req.param('id'));
    const outcome = room
      ? await room.join(await playerOf(c))
      : { ok: false as const, reason: 'missing' as const };
    if (!outcome.ok) {
      return c.json({ error: outcome.reason }, outcome.reason === 'full' ? 409 : 404);
    }
    return c.json({ seat: outcome.seat, token: outcome.token }, 201);
  });

  /** A player's socket to the room; its token names its seat. */
  /**
   * A room as a device's list shows it, for the seat whose token comes in `X-Room-Token` (never in
   * the address, which logs keep): 404 when the room is gone or the token holds no seat in it.
   */
  gameRoomsController.get('/:id/summary', async (c) => {
    const room = roomOf(c.env, c.req.param('id'));
    const token = c.req.header(ROOM_TOKEN_HEADER) ?? '';
    const summary = room && token ? await room.summary(token) : null;
    return summary ? c.json(summary) : c.json({ error: 'gone' }, 404);
  });

  /** Closes a room for good: only its creator's token may (403 otherwise; 404 for no room). */
  gameRoomsController.delete('/:id', async (c) => {
    const room = roomOf(c.env, c.req.param('id'));
    const token = c.req.header(ROOM_TOKEN_HEADER) ?? '';
    if (!room || !token) {
      return c.json({ error: 'gone' }, 404);
    }
    const outcome = await room.close(token);
    if (outcome === 'closed') {
      return c.body(null, 204);
    }
    return outcome === 'not-yours'
      ? c.json({ error: outcome }, 403)
      : c.json({ error: outcome }, 404);
  });

  gameRoomsController.get('/:id/socket', async (c) => {
    const room = roomOf(c.env, c.req.param('id'));
    if (!room) {
      return c.json({ error: 'missing' }, 404);
    }
    return room.fetch(c.req.raw);
  });

  return gameRoomsController;
}
