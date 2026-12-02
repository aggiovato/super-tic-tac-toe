import { inject, Injectable } from '@angular/core';
import type { GameId } from '@catalog';
import type { GameRoomSummary } from '@protocol';
import type { RememberedRoom } from './online.model';
import { GameRoomsApi } from './game-rooms-api';
import { RoomMemory } from './room-memory';

/**
 * This device's rooms: creating one (this device takes seat 0 and keeps its token; the room's id is
 * the invitation), listing those it holds a seat in, and entering, leaving or closing them.
 */
@Injectable({ providedIn: 'root' })
export class OnlineRooms {
  private readonly api = inject(GameRoomsApi);
  private readonly credentials = inject(RoomMemory);

  /** The rooms this device holds a seat in, newest first. */
  mine(): RememberedRoom[] {
    return this.credentials.recent(Date.now());
  }

  /** How `room` stands now, as its seat here sees it; null when it is gone. */
  summary(room: RememberedRoom): Promise<GameRoomSummary | null> {
    return this.api.summary(room.roomId, room.token);
  }

  /** Enters `room` again from the list: its seat is taken back without asking. */
  enter(roomId: string): void {
    this.credentials.setLeft(roomId, false);
  }

  /** Leaves `room` for good on this device: its seat is forgotten; the room goes on for the other. */
  leave(roomId: string): void {
    this.credentials.forget(roomId);
  }

  /** Closes a room this device created, for both players, and forgets it. */
  async close(room: RememberedRoom): Promise<void> {
    await this.api.close(room.roomId, room.token);
    this.credentials.forget(room.roomId);
  }

  /** A new room for `gameId` in `variant`; resolves to its id. */
  async create(gameId: GameId, variant: string): Promise<string> {
    const { roomId, seat, token } = await this.api.create(gameId, variant);
    this.credentials.save(roomId, { gameId, seat, token, savedAt: Date.now() });
    return roomId;
  }
}
