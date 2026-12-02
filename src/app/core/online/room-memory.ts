import { DOCUMENT, inject, Injectable } from '@angular/core';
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
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage ?? null;
  private memory: Record<string, RoomCredentials> = {};

  get(roomId: string): RoomCredentials | null {
    return this.read()[roomId] ?? null;
  }

  /**
   * The rooms this device holds a seat in, newest first, leaving out those saved more than a week ago
   * (likely gone: only their own activity, which this device does not see, would have kept them).
   */
  recent(now: number): RememberedRoom[] {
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

  private read(): Record<string, RoomCredentials> {
    try {
      const raw = this.storage?.getItem(KEY);
      return raw ? (JSON.parse(raw) as Record<string, RoomCredentials>) : this.memory;
    } catch {
      return this.memory;
    }
  }

  private write(all: Record<string, RoomCredentials>): void {
    this.memory = all;
    try {
      this.storage?.setItem(KEY, JSON.stringify(all));
    } catch {
      // Storage full or blocked: the seat lasts for this visit.
    }
  }
}
