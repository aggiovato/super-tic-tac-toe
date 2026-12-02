import { TestBed } from '@angular/core/testing';
import { RoomMemory } from './room-memory';

describe('the seats this device holds', () => {
  beforeEach(() => localStorage.clear());

  it('remembers the last chat message read in a room, only ever forward', () => {
    const store = TestBed.inject(RoomMemory);
    store.save('room-1', { gameId: 'classic', seat: 0, token: 't', savedAt: Date.now() });
    store.setReadChat('room-1', 4);
    store.setReadChat('room-1', 2);
    expect(store.get('room-1')?.readChat).toBe(4);
    // Without a seat in the room there is nothing to remember it with.
    store.setReadChat('room-2', 9);
    expect(store.get('room-2')).toBeNull();
  });

  it('lists the rooms of the last week, newest first', () => {
    const store = TestBed.inject(RoomMemory);
    const day = 24 * 60 * 60 * 1000;
    const now = 100 * day;
    store.save('old', { gameId: 'dots', seat: 1, token: 'a', savedAt: now - 7.5 * day });
    store.save('older', { gameId: 'classic', seat: 0, token: 'b', savedAt: now - 3 * day });
    store.save('newer', { gameId: 'fleet', seat: 0, token: 'c', savedAt: now - day });
    expect(store.recent(now).map((room) => room.roomId)).toEqual(['newer', 'older']);
    expect(store.recent(now)[0]).toMatchObject({ gameId: 'fleet', seat: 0 });
  });

  it('forgets a room of a game this version cannot play, or kept without its seat', () => {
    const now = Date.now();
    localStorage.setItem(
      'super3t.online-rooms',
      JSON.stringify({
        kept: { gameId: 'classic', seat: 0, token: 't', savedAt: now },
        renamed: { gameId: 'super-3t', seat: 0, token: 't', savedAt: now },
        broken: { gameId: 'dots', savedAt: now },
      }),
    );
    const memory = TestBed.inject(RoomMemory);
    expect(memory.recent(now).map((room) => room.roomId)).toEqual(['kept']);
    const kept = JSON.parse(localStorage.getItem('super3t.online-rooms') ?? '{}') as object;
    expect(Object.keys(kept)).toEqual(['kept']);
  });
});
