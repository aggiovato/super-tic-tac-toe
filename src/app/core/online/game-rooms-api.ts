import { Injectable } from '@angular/core';
import type { GameId } from '@catalog';
import {
  type CreatedGameRoom,
  type CreateGameRoomRequest,
  GAME_ROOMS_PATH,
  type GameRoomSummary,
  type JoinRefusal,
  ROOM_TOKEN_HEADER,
  type SeatGrant,
} from '@protocol';

/** A request the server did not answer, or answered with an error it does not explain. */
export class RoomsUnreachable extends Error {
  constructor(cause?: unknown) {
    super('The rooms server could not be reached.', { cause });
  }
}

/** The rooms' HTTP API, on the app's own origin (`/api`). */
@Injectable({ providedIn: 'root' })
export class GameRoomsApi {
  /** A new room for `gameId`; this device gets seat 0. */
  async create(gameId: GameId, variant: string): Promise<CreatedGameRoom> {
    const body: CreateGameRoomRequest = { gameId, variant };
    const response = await this.post(GAME_ROOMS_PATH, body);
    if (response.status !== 201) {
      throw new RoomsUnreachable(response.status);
    }
    return (await response.json()) as CreatedGameRoom;
  }

  /** The guest's seat in `roomId`, or why there is none. */
  async join(roomId: string): Promise<SeatGrant | JoinRefusal> {
    const response = await this.post(`${GAME_ROOMS_PATH}/${encodeURIComponent(roomId)}/join`);
    if (response.status === 201) {
      return (await response.json()) as SeatGrant;
    }
    if (response.status === 404 || response.status === 409) {
      return response.status === 404 ? 'missing' : 'full';
    }
    throw new RoomsUnreachable(response.status);
  }

  /** `roomId` as the seat of `token` sees it; null when the room is gone (or the seat is not). */
  async summary(roomId: string, token: string): Promise<GameRoomSummary | null> {
    const response = await this.send('GET', `${this.pathOf(roomId)}/summary`, token);
    if (response.status === 404) {
      return null;
    }
    if (!response.ok) {
      throw new RoomsUnreachable(response.status);
    }
    return (await response.json()) as GameRoomSummary;
  }

  /** Closes `roomId` for good (its creator's token): true, or false when it was already gone. */
  async close(roomId: string, token: string): Promise<boolean> {
    const response = await this.send('DELETE', this.pathOf(roomId), token);
    if (response.status === 204 || response.status === 404) {
      return response.status === 204;
    }
    throw new RoomsUnreachable(response.status);
  }

  private pathOf(roomId: string): string {
    return `${GAME_ROOMS_PATH}/${encodeURIComponent(roomId)}`;
  }

  /** A request with a seat's token in its header (never in the address). */
  private async send(method: string, path: string, token: string): Promise<Response> {
    try {
      return await fetch(path, { method, headers: { [ROOM_TOKEN_HEADER]: token } });
    } catch (error) {
      throw new RoomsUnreachable(error);
    }
  }

  private async post(path: string, body?: unknown): Promise<Response> {
    try {
      return await fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new RoomsUnreachable(error);
    }
  }
}
