import { DOCUMENT, Injectable, inject } from '@angular/core';

/**
 * What this device keeps between visits: local storage, by key. Storage can be missing or blocked
 * (private mode, a full quota, a browser that throws on reading it): reading then finds nothing and
 * writing says it could not (`false`), so each caller decides what lasts for the visit only.
 */
@Injectable({ providedIn: 'root' })
export class DeviceStore {
  private readonly storage = this.open();

  read(key: string): string | null {
    try {
      return this.storage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }

  /** Keeps `value` under `key`; false when the device could not. */
  write(key: string, value: string): boolean {
    try {
      this.storage?.setItem(key, value);
      return this.storage !== null;
    } catch {
      return false;
    }
  }

  remove(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // Blocked storage kept nothing to remove.
    }
  }

  /** What `key` holds, parsed; null when there is nothing or it is not JSON. */
  readJson(key: string): unknown {
    const raw = this.read(key);
    if (raw === null) {
      return null;
    }
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return null;
    }
  }

  writeJson(key: string, value: unknown): boolean {
    return this.write(key, JSON.stringify(value));
  }

  /** The device's local storage; reaching it can itself throw where it is blocked. */
  private open(): Storage | null {
    try {
      return inject(DOCUMENT).defaultView?.localStorage ?? null;
    } catch {
      return null;
    }
  }
}
