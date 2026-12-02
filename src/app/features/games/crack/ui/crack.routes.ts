import type { Routes } from '@angular/router';
import { provideCrackMatch } from '@crack/session';
import { CrackStore } from '@crack/state';
import { gameRoutes } from '@games';

/** Code Crack's routes, under `/crack`. Online, the room sends this seat only its view of the game:
 * the breaker never the code. */
export const CRACK_ROUTES: Routes = gameRoutes({
  id: 'crack',
  page: () => import('./crack-page/crack-page').then((m) => m.CrackPage),
  store: CrackStore,
  session: () => [provideCrackMatch()],
});
