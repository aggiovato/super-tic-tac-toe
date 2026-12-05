// A room's verified results waiting in its outbox: they keep the room's alarm, whatever happens to
// the room. The database itself is left out (it may or may not run beside the tests): every
// result here is due far ahead, so no alarm tries to write it.
import { runDurableObjectAlarm, runInDurableObject, SELF } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import type { GameResultRow } from '../src/models';
import { SqliteResultOutbox } from '../src/repositories';

const BASE = 'http://api.test/api';
/** Far ahead of any test: a result due then is never tried here. */
const LATER = Date.now() + 365 * 24 * 60 * 60_000;

async function createRoom() {
  const response = await SELF.fetch(`${BASE}/game-rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': crypto.randomUUID() },
    body: JSON.stringify({ gameId: 'classic' }),
  });
  expect(response.status).toBe(201);
  return response.json<{ roomId: string; token: string }>();
}

const owed = (roomId: string): GameResultRow => ({
  id: 'id-1',
  gameId: 'classic',
  variant: '',
  source: 'online',
  origin: `${roomId}#1`,
  users: ['u-ana', null],
  seat1: 'guest',
  winner: 0,
  moves: 5,
  finishedAt: 1,
});

/** A room owing one result, due far ahead. */
async function owingRoom() {
  const room = await createRoom();
  const stub = env.GAME_ROOMS.get(env.GAME_ROOMS.idFromString(room.roomId));
  await runInDurableObject(stub, (_room, state) => {
    const outbox = new SqliteResultOutbox(state.storage.sql);
    outbox.add(owed(room.roomId), Date.now());
    outbox.defer(`${room.roomId}#1`, 1, LATER);
  });
  return { ...room, stub };
}

const owes = (stub: DurableObjectStub) =>
  runInDurableObject(stub, async (_room, state) => ({
    due: new SqliteResultOutbox(state.storage.sql).nextDueAt(),
    alarm: await state.storage.getAlarm(),
  }));

describe('a room owing a verified result', () => {
  it('keeps it, and an alarm for it, once its creator closes the room', async () => {
    const { roomId, token, stub } = await owingRoom();
    const closed = await SELF.fetch(`${BASE}/game-rooms/${roomId}`, {
      method: 'DELETE',
      headers: { 'X-Room-Token': token, 'cf-connecting-ip': crypto.randomUUID() },
    });
    expect(closed.status).toBe(204);
    expect(await owes(stub)).toEqual({ due: LATER, alarm: LATER });
  });

  it('keeps it, and an alarm for it, once the room expires', async () => {
    const { stub } = await owingRoom();
    // Left alone past its time: the alarm expires it.
    await runInDurableObject(stub, (_room, state) => {
      state.storage.sql.exec('UPDATE room SET updated_at = 0 WHERE id = 1');
    });
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    await runInDurableObject(stub, (_room, state) => {
      expect(state.storage.sql.exec('SELECT * FROM room').toArray()).toEqual([]);
    });
    expect(await owes(stub)).toEqual({ due: LATER, alarm: LATER });
  });
});
