import { DestroyRef, DOCUMENT, inject, type Signal, signal } from '@angular/core';

/** How far a finger pulls past the page's edge before the swipe goes. */
const PULL_PX = 60;

/**
 * A pull past the page's edge on a touch screen, as a way to the next page: `up` at the bottom of
 * the page (the finger moving up), `down` at its top. It never takes over an ordinary scroll: a
 * touch that starts away from that edge is left alone. Returns how far the pull has gone (0 to 1),
 * so what points the way can follow the finger. Call in an injection context.
 */
export function edgeSwipe(direction: 'up' | 'down', go: () => void): Signal<number> {
  const document = inject(DOCUMENT);
  const view = document.defaultView;
  const progress = signal(0);
  if (!view) {
    return progress.asReadonly();
  }
  let startY: number | null = null;
  let gone = false;

  const atEdge = () => {
    const root = document.documentElement;
    return direction === 'up'
      ? view.scrollY + view.innerHeight >= root.scrollHeight - 2
      : view.scrollY <= 0;
  };
  const start = (event: TouchEvent) => {
    startY = event.touches.length === 1 && atEdge() ? (event.touches[0]?.clientY ?? null) : null;
    gone = false;
  };
  const move = (event: TouchEvent) => {
    const y = event.touches[0]?.clientY;
    if (startY === null || y === undefined || gone) return;
    const pull = direction === 'up' ? startY - y : y - startY;
    progress.set(Math.max(0, Math.min(1, pull / PULL_PX)));
    if (pull >= PULL_PX) {
      gone = true;
      go();
    }
  };
  const end = () => {
    startY = null;
    progress.set(0);
  };

  view.addEventListener('touchstart', start, { passive: true });
  view.addEventListener('touchmove', move, { passive: true });
  view.addEventListener('touchend', end, { passive: true });
  view.addEventListener('touchcancel', end, { passive: true });
  inject(DestroyRef).onDestroy(() => {
    view.removeEventListener('touchstart', start);
    view.removeEventListener('touchmove', move);
    view.removeEventListener('touchend', end);
    view.removeEventListener('touchcancel', end);
  });
  return progress.asReadonly();
}
