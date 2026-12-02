import { runInDurableObject, SELF } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { HEARTBEAT_REPLY } from '@protocol';
import type { GameRoomState, ServerMessage } from '../src/models';

const BASE = 'http://api.test/api';

/** A request from a fresh address (so the rate limit stays out of the way). */
async function call(path: string, body?: unknown): Promise<Response> {
  return SELF.fetch(`${BASE}${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': crypto.randomUUID() },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function createRoom() {
  const response = await call('/game-rooms', { gameId: 'classic' });
  expect(response.status).toBe(201);
  return response.json<{ roomId: string; seat: 0; token: string }>();
}

/** A player's socket and a way to wait for a state that matches. */
async function connect(roomId: string, token: string) {
  const response = await SELF.fetch(`${BASE}/game-rooms/${roomId}/socket?token=${token}`, {
    headers: { Upgrade: 'websocket' },
  });
  const socket = response.webSocket;
  if (!socket) throw new Error('No socket');
  socket.accept();
  const states: GameRoomState[] = [];
  const waiting: { when: (s: GameRoomState) => boolean; resolve: (s: GameRoomState) => void }[] =
    [];
  socket.addEventListener('message', (event: MessageEvent) => {
    if (event.data === HEARTBEAT_REPLY) return;
    const message = JSON.parse(event.data as string) as ServerMessage;
    if (message.type !== 'state') return;
    const waiter = waiting.findIndex(({ when }) => when(message));
    if (waiter === -1) states.push(message);
    else waiting.splice(waiter, 1)[0]?.resolve(message);
  });
  const state = (when: (s: GameRoomState) => boolean) => {
    const index = states.findIndex(when);
    if (index !== -1) return Promise.resolve(states.splice(index, 1)[0]);
    return new Promise<GameRoomState>((resolve) => waiting.push({ when, resolve }));
  };
  return { socket, state };
}

/** A room with both seats taken and both players connected. */
async function playing() {
  const host = await createRoom();
  const joined = await call(`/game-rooms/${host.roomId}/join`, {});
  const guest = await joined.json<{ token: string }>();
  const x = await connect(host.roomId, host.token);
  const o = await connect(host.roomId, guest.token);
  await x.state((s) => s.seats[1].online);
  return { roomId: host.roomId, x, o, hostToken: host.token, guestToken: guest.token };
}

/** A request that carries a seat's token in its header. */
function withToken(path: string, token: string, method = 'GET'): Promise<Response> {
  return SELF.fetch(`${BASE}${path}`, {
    method,
    headers: { 'X-Room-Token': token, 'cf-connecting-ip': crypto.randomUUID() },
  });
}

describe('a device’s rooms', () => {
  it('sums a room up for each seat, without its moves', async () => {
    const { roomId, x, o, hostToken, guestToken } = await playing();
    const host = await (
      await withToken(`/game-rooms/${roomId}/summary`, hostToken)
    ).json<Record<string, unknown>>();
    expect(host).toMatchObject({ gameId: 'classic', game: 1, you: 0 });
    expect(host['seats']).toEqual([
      { taken: true, online: true, alias: null },
      { taken: true, online: true, alias: null },
    ]);
    expect(host).not.toHaveProperty('moves');
    const guest = await (
      await withToken(`/game-rooms/${roomId}/summary`, guestToken)
    ).json<Record<string, unknown>>();
    expect(guest['you']).toBe(1);
    x.socket.close();
    o.socket.close();
  });

  it('knows no room for a token that holds no seat, or none at all', async () => {
    const { roomId } = await createRoom();
    expect((await withToken(`/game-rooms/${roomId}/summary`, 'nobody')).status).toBe(404);
    expect((await call(`/game-rooms/${roomId}/summary`)).status).toBe(404);
  });

  it('lets only its creator close a room; the players hear it is gone', async () => {
    const { roomId, x, o, hostToken, guestToken } = await playing();
    const closed = new Promise<string>((resolve) =>
      o.socket.addEventListener('close', (event: CloseEvent) => resolve(event.reason)),
    );
    expect((await withToken(`/game-rooms/${roomId}`, guestToken, 'DELETE')).status).toBe(403);
    expect((await withToken(`/game-rooms/${roomId}`, hostToken, 'DELETE')).status).toBe(204);
    expect(await closed).toBe('The room expired');
    expect((await withToken(`/game-rooms/${roomId}/summary`, hostToken)).status).toBe(404);
    expect((await withToken(`/game-rooms/${roomId}`, hostToken, 'DELETE')).status).toBe(404);
    x.socket.close();
  });

  it('reads a room it cannot play as gone, and its creator can still close it', async () => {
    const { roomId, token } = await createRoom();
    // A room made under a game id since renamed (super-3t became super3t).
    const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromString(roomId));
    await runInDurableObject(stub, (_room, state) => {
      state.storage.sql.exec("UPDATE room SET game_id = 'super-3t' WHERE id = 1");
    });
    expect((await withToken(`/game-rooms/${roomId}/summary`, token)).status).toBe(404);
    expect((await withToken(`/game-rooms/${roomId}`, token, 'DELETE')).status).toBe(204);
  });
});
