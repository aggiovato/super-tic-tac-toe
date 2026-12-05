/** What a room's single alarm may be waiting for, each null when there is nothing to wait for. */
export interface RoomAlarms {
  /** The room's expiry (null once it is gone). */
  readonly expiresAt: number | null;
  /** The next sweep for silent sockets (null with no socket). */
  readonly sweepAt: number | null;
  /** The next delivery of a verified result (null with none waiting). */
  readonly deliveryAt: number | null;
}

/**
 * When a room's alarm should ring: the soonest of what it waits for, or null for no alarm. A
 * Durable Object has one alarm, so every timer the room needs is folded into it here.
 */
export function nextAlarmAt({ expiresAt, sweepAt, deliveryAt }: RoomAlarms): number | null {
  const times = [expiresAt, sweepAt, deliveryAt].filter((time): time is number => time !== null);
  return times.length > 0 ? Math.min(...times) : null;
}
