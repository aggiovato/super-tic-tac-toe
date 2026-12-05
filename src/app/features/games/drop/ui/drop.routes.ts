import type { Routes } from '@angular/router';
import { provideDropMatch } from '@drop/session';
import { DropStore } from '@drop/state';
import { gameRoutes } from '@games';

/** Disc Drop's routes, under `/drop`. */
export const DROP_ROUTES: Routes = gameRoutes({
  id: 'drop',
  page: () => import('./drop-page/drop-page').then((m) => m.DropPage),
  store: DropStore,
  session: () => [provideDropMatch()],
});
