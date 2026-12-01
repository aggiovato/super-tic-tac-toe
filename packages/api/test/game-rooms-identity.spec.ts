import { runInDurableObject } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { gameRoomsRoutes } from '../src/controllers/game-rooms.controller';
import { SqliteGameRoomRepository } from '../src/repositories';

describe('a room taken signed in', () => {
  it('seats each player with their account', async () => {
    let next: { userId: string; alias: string } | null = { userId: 'u-ana', alias: 'Ana' };
    const routes = gameRoomsRoutes(() => Promise.resolve(next));
    const post = (path: string, body?: unknown) =>
      routes.request(
        path,
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body ?? {}),
        },
        env,
      );
    const created = await (await post('/', { gameId: 'classic' })).json<{ roomId: string }>();
    next = null;
    await post(`/${created.roomId}/join`);
    const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromString(created.roomId));
    const players = await runInDurableObject(stub, (_room, state) =>
      new SqliteGameRoomRepository(state.storage.sql).players(),
    );
    expect(players).toEqual([{ userId: 'u-ana', alias: 'Ana' }, null]);
  });
});
