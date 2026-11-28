import type { Routes } from '@angular/router';
import { provideCrackMatch } from '@crack/session';
import { CrackStore } from '@crack/state';
import { historyRoute } from '@history';
import { preloadMatch, provideActiveGame, provideMatchStorage } from '@match';
import { openOnlineRoom, provideOnlineRoom } from '@online';

/**
 * Code Crack's routes, under `/crack`: its store, session and Worker live with the route. Online,
 * the room sends this seat only its view of the game: the breaker never the code.
 */
export const CRACK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./crack-page/crack-page').then((m) => m.CrackPage),
    // The saved game is read before the page renders, so it fades in already in place.
    resolve: { saved: preloadMatch('crack') },
    providers: [
      provideCrackMatch(),
      provideMatchStorage('crack'),
      CrackStore,
      provideActiveGame('crack', CrackStore),
    ],
    // The history opens as a ticket over the game, which stays as it is.
    children: [{ path: '', children: [] }, historyRoute('crack')],
  },
  {
    // An online game by invitation: the room on the server is the other player; nothing is saved here.
    path: 'online/:roomId',
    loadComponent: () => import('./crack-page/crack-page').then((m) => m.CrackPage),
    resolve: { roomId: openOnlineRoom },
    providers: [
      provideCrackMatch(),
      provideOnlineRoom('crack'),
      CrackStore,
      provideActiveGame('crack', CrackStore),
    ],
    // The history opens as a ticket over the game, which stays as it is.
    children: [{ path: '', children: [] }, historyRoute('crack')],
  },
];
