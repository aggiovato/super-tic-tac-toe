import type { Routes } from '@angular/router';
import { provideClassicMatch } from '@classic/session';
import { ClassicStore } from '@classic/state';
import { gameRoutes } from '@games';

/** The classic game's routes, under `/classic`. */
export const CLASSIC_ROUTES: Routes = gameRoutes({
  id: 'classic',
  page: () => import('./classic-page/classic-page').then((m) => m.ClassicPage),
  store: ClassicStore,
  session: () => [provideClassicMatch()],
});
