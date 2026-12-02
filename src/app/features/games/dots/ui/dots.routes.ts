import type { Routes } from '@angular/router';
import { provideDotsMatch } from '@dots/session';
import { DotsStore } from '@dots/state';
import { gameRoutes } from '@games';

/** Dots and Boxes' routes, under `/dots`. */
export const DOTS_ROUTES: Routes = gameRoutes({
  id: 'dots',
  page: () => import('./dots-page/dots-page').then((m) => m.DotsPage),
  store: DotsStore,
  session: () => [provideDotsMatch()],
});
