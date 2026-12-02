import type { Routes } from '@angular/router';
import { gameRoutes } from '@games';
import { CHALLENGES } from '@super3t/challenge';
import { provideChallenge, provideSuper3tSession, provideWorkerComputer } from '@super3t/session';
import { Super3tStore } from '@super3t/state';

/** Super 3T's routes, under `/super3t`, and its tactical challenges. */
export const SUPER3T_ROUTES: Routes = gameRoutes({
  id: 'super3t',
  page: () => import('./super3t-page/super3t-page').then((m) => m.Super3tPage),
  store: Super3tStore,
  session: () => [provideSuper3tSession(), provideWorkerComputer()],
  extra: [
    {
      path: 'challenge/:id',
      loadComponent: () => import('./challenge-page/challenge-page').then((m) => m.ChallengePage),
      // A prepared position and its defender instead of a new game and the Worker.
      providers: [provideChallenge(), Super3tStore],
    },
    { path: 'challenge', pathMatch: 'full', redirectTo: `challenge/${CHALLENGES[0]?.id ?? ''}` },
  ],
});
