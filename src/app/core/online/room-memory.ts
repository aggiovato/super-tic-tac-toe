import { isGameId } from '@catalog';
import { inject, Injectable } from '@angular/core';
import { DeviceStore } from '@device';
import type { RememberedRoom, RoomCredentials } from './online.model';

const KEY = 'super3t.online-rooms';
/** A room expires after a week idle; its seat is forgotten a day later. */
const KEEP_MS = 8 * 24 * 60 * 60 * 1000;
/** A room left alone for a week deletes itself (the API's alarm). */
const ROOM_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * What this device remembers of each room it plays in, by room id, in local storage: its seat (the
 * token, the only proof; whether it left) and the last chat message it read. The seats: reopening an invitation link takes
 * back the same seat instead of asking for a new one. Without storage (private mode) it keeps them
 * for this visit only.
 */
@Injectable({ providedIn: 'root' })
export class RoomMemory {
  private readonly device = inject(DeviceStore);
  private memory: Record<string, RoomCredentials> = {};

  get(roomId: string): RoomCredentials | null {
    return this.read()[roomId] ?? null;
  }

  /**
   * The rooms this device holds a seat in, newest first, leaving out those saved more than a week ago
   * (likely gone: only their own activity, which this device does not see, would have kept them).
   */
  recent(now: number): RememberedRoom[] {
    this.dropUnplayable();
    return Object.entries(this.read())
      .filter(([, saved]) => now - saved.savedAt < ROOM_TTL_MS)
      .sort(([, a], [, b]) => b.savedAt - a.savedAt)
      .map(([roomId, saved]) => ({ roomId, ...saved }));
  }

  save(roomId: string, credentials: RoomCredentials): void {
    const now = credentials.savedAt;
    const kept = Object.fromEntries(
      Object.entries(this.read()).filter(([, saved]) => now - saved.savedAt < KEEP_MS),
    );
    this.write({ ...kept, [roomId]: credentials });
  }

  /** Forgets `roomId` and its seat on this device (leaving it for good, or a room gone). */
  forget(roomId: string): void {
    const kept = { ...this.read() };
    delete kept[roomId];
    this.write(kept);
  }

  /** Marks the seat in `roomId` as left, or taken back; nothing when this device holds none. */
  setLeft(roomId: string, left: boolean): void {
    const saved = this.get(roomId);
    if (saved && !!saved.left !== left) {
      this.write({ ...this.read(), [roomId]: { ...saved, left } });
    }
  }

  /** Remembers the last chat message seen in `roomId` on this device; nothing without a seat. */
  setReadChat(roomId: string, id: number): void {
    const saved = this.get(roomId);
    if (saved && (saved.readChat ?? 0) < id) {
      this.write({ ...this.read(), [roomId]: { ...saved, readChat: id } });
    }
  }

  /**
   * Forgets what this version cannot play: a room of a game since renamed or removed (Super 3T's
   * rooms from before its id became `super3t`), or one kept without its seat. Listed, it could
   * only fail; its server copy expires on its own.
   */
  private dropUnplayable(): void {
    const all = this.read();
    const kept = Object.fromEntries(
      Object.entries(all).filter(
        ([, saved]) =>
          isGameId(saved.gameId) &&
          typeof saved.token === 'string' &&
          (saved.seat === 0 || saved.seat === 1) &&
          typeof saved.savedAt === 'number',
      ),
    );
    if (Object.keys(kept).length !== Object.keys(all).length) {
      this.write(kept);
    }
  }

  private read(): Record<string, RoomCredentials> {
    const saved = this.device.readJson(KEY);
    return saved && typeof saved === 'object'
      ? (saved as Record<string, RoomCredentials>)
      : this.memory;
  }

  /** Kept on the device; where it cannot be (storage full or blocked), the seats last this visit. */
  private write(all: Record<string, RoomCredentials>): void {
    this.memory = all;
    this.device.writeJson(KEY, all);
  }
}
