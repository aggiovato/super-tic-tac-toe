import { DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';

const KEY = 'super3t.focus';

/**
 * Focus mode: the game alone. The page's masthead (title, history, settings, the account), the
 * games' menu and library and the chat's button go away; the departure board, the players and the
 * game's actions stay. Remembered on this device, so the next game opens in focus too. Entering it
 * also asks the browser for its full screen where it has one (not iPhone Safari, nor an installed
 * app, which already has none); leaving the browser's full screen leaves focus.
 */
@Injectable({ providedIn: 'root' })
export class GameFocus {
  private readonly document = inject(DOCUMENT);
  private readonly storage = this.document.defaultView?.localStorage ?? null;
  readonly on = signal(this.read());
  /** Focus asked for the browser's full screen: leaving it is leaving focus. */
  private fullscreen = false;

  constructor() {
    const leftFullscreen = () => {
      if (this.fullscreen && !this.document.fullscreenElement) {
        this.fullscreen = false;
        this.set(false);
      }
    };
    // Escape leaves focus when nothing else (a ticket, the browser's full screen) takes it first.
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        this.on() &&
        !event.defaultPrevented &&
        !this.document.fullscreenElement &&
        !this.document.querySelector('dialog[open]')
      ) {
        this.exit();
      }
    };
    this.document.addEventListener('fullscreenchange', leftFullscreen);
    this.document.addEventListener('keydown', escape);
    inject(DestroyRef).onDestroy(() => {
      this.document.removeEventListener('fullscreenchange', leftFullscreen);
      this.document.removeEventListener('keydown', escape);
    });
  }

  enter(): void {
    this.set(true);
    const root = this.document.documentElement;
    const installed = this.document.defaultView?.matchMedia('(display-mode: standalone)').matches;
    if (!installed && root.requestFullscreen && !this.document.fullscreenElement) {
      root.requestFullscreen({ navigationUI: 'hide' }).then(
        () => (this.fullscreen = true),
        () => undefined,
      );
    }
  }

  exit(): void {
    this.set(false);
    if (this.fullscreen && this.document.fullscreenElement) {
      this.fullscreen = false;
      void this.document.exitFullscreen().catch(() => undefined);
    }
  }

  private set(on: boolean): void {
    this.on.set(on);
    try {
      if (on) {
        this.storage?.setItem(KEY, '1');
      } else {
        this.storage?.removeItem(KEY);
      }
    } catch {
      // Private mode: focus just is not remembered.
    }
  }

  private read(): boolean {
    try {
      return this.storage?.getItem(KEY) === '1';
    } catch {
      return false;
    }
  }
}
