import {
  ApplicationConfig,
  DOCUMENT,
  inject,
  isDevMode,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  type ActivatedRouteSnapshot,
  PreloadAllModules,
  provideRouter,
  withAutoCleanupInjectors,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { Preferences } from '@preferences';
import { GAME_PREVIEWS } from '@library';
import { provideAppUpdates } from '@pwa';
import { GAME_PREVIEW_COMPONENTS } from './game-ui';
import { provideGameRepository } from '@storage';
import { routes } from './app.routes';

/** The deepest route of a navigation. */
function deepest(snapshot: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  let route = snapshot;
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route;
}

/** Whether the deepest route of a navigation opens over its page (`data.overlay`). */
function isOverlay(snapshot: ActivatedRouteSnapshot): boolean {
  return deepest(snapshot).data['overlay'] === true;
}

/** A page's place in the carousel (`data.deck`: the launcher 0, the catalogue 1), if it has one. */
function deckOf(snapshot: ActivatedRouteSnapshot): number | null {
  const deck: unknown = deepest(snapshot).data['deck'];
  return typeof deck === 'number' ? deck : null;
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Moving between pages (a game, its history, a challenge, another game) cross-fades with a
    // short rise (styles.css), skipped when motion is reduced.
    provideRouter(
      routes,
      // A route's providers (a game's store and Worker, an online room and its socket) are destroyed
      // when the route is left, as their DestroyRef hooks expect; without it they would live on.
      withAutoCleanupInjectors(),
      // The other games' code loads in the background once the app is up: the first visit to one
      // starts its page change at once instead of waiting for its chunk.
      withPreloading(PreloadAllModules),
      withViewTransitions({
        onViewTransitionCreated: ({ transition, from, to }) => {
          // A ticket opening or closing over the game (the history) is not a page change.
          if (inject(Preferences).reducedMotion() || isOverlay(from) || isOverlay(to)) {
            transition.skipTransition();
            return;
          }
          // Between the carousel's pages, the page slides to the next one, or back (styles.css).
          const [before, after] = [deckOf(from), deckOf(to)];
          if (before !== null && after !== null && before !== after) {
            const root = inject(DOCUMENT).documentElement;
            const way = after > before ? 'carousel-forward' : 'carousel-back';
            root.classList.add(way);
            void transition.finished.finally(() => root.classList.remove(way));
          }
        },
      }),
    ),
    provideGameRepository(),
    // Offline play (production builds only): the shell, every game, the opponents' Workers, fonts
    // and textures are cached once the app is stable (ngsw-config.json).
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    // Each game's scene in the library, from the app's game UI registry.
    { provide: GAME_PREVIEWS, useValue: GAME_PREVIEW_COMPONENTS },
    // New versions: heard from the start, offered once the game is saved (UpdateNotice).
    provideAppUpdates(),
  ],
};
