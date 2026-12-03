import type { Routes } from '@angular/router';
import { GAMES } from '@catalog';
import { GAME_UI } from './game-ui';

/**
 * The launcher at the root, then one route per game of the catalog, each loaded on demand with its
 * own providers (`GAME_UI`). Every start lands on the launcher; a link into a game or a room goes
 * straight there. The paths of the single-game versions redirect to Super 3T.
 */
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('@launcher').then((m) => m.LauncherPage),
    // The first page of the carousel; the catalogue is the next (`deck` 1).
    data: { deck: 0 },
  },
  { path: 'games', loadChildren: () => import('@catalogue').then((m) => m.CATALOGUE_ROUTES) },
  { path: 'account', loadChildren: () => import('@profile').then((m) => m.PROFILE_ROUTES) },
  { path: 'rooms', loadChildren: () => import('@rooms').then((m) => m.ROOMS_ROUTES) },
  ...GAMES.map(({ id }) => ({ path: id, loadChildren: GAME_UI[id].routes })),
  { path: 'challenge/:id', redirectTo: 'super3t/challenge/:id' },
  { path: 'challenge', redirectTo: 'super3t/challenge' },
  { path: '**', redirectTo: '' },
];
