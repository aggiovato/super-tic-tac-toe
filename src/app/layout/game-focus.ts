import { ApplicationRef, DOCUMENT, DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Preferences } from '@preferences';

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
  private readonly app = inject(ApplicationRef);
  private readonly preferences = inject(Preferences);
  readonly on = signal(this.read());
  /** Focus asked for the browser's full screen: leaving it is leaving focus. */
  private fullscreen = false;

  constructor() {
    const leftFullscreen = () => {
      if (this.fullscreen && !this.document.fullscreenElement) {
        this.fullscreen = false;
        this.shift(false);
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

  /**
   * Enters focus: the browser's full screen first (where it has one), so the window has its new
   * size before anything moves; then the page glides into focus.
   */
  enter(): void {
    const root = this.document.documentElement;
    const installed = this.document.defaultView?.matchMedia('(display-mode: standalone)').matches;
    if (installed || !root.requestFullscreen || this.document.fullscreenElement) {
      this.shift(true);
      return;
    }
    root.requestFullscreen({ navigationUI: 'hide' }).then(
      () => {
        this.fullscreen = true;
        this.shift(true);
      },
      () => this.shift(true),
    );
  }

  /** Leaves focus: the browser's full screen first, then the page glides back. */
  exit(): void {
    if (this.fullscreen && this.document.fullscreenElement) {
      this.fullscreen = false;
      void this.document.exitFullscreen().then(
        () => this.shift(false),
        () => this.shift(false),
      );
      return;
    }
    this.shift(false);
  }

  /**
   * Turns focus on or off in one view transition: the page before and after are captured, and the
   * departure board, the board and the score each glide from where they were to where they go
   * (`focus-shift` on the root names them) while the masthead fades. At once under reduced motion,
   * or where the browser has no view transitions.
   */
  private shift(on: boolean): void {
    if (this.on() === on) {
      return;
    }
    const root = this.document.documentElement;
    if (this.preferences.reducedMotion() || !this.document.startViewTransition) {
      this.set(on);
      return;
    }
    root.classList.add('focus-shift');
    const transition = this.document.startViewTransition(() => {
      this.set(on);
      this.app.tick();
    });
    void transition.finished.finally(() => root.classList.remove('focus-shift'));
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
