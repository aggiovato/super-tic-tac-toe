import type { EnvironmentProviders, Provider, ProviderToken, Type } from '@angular/core';
import type { Routes } from '@angular/router';
import type { GameId } from '@catalog';
import { historyRoute } from '@history';
import { type MatchApi, preloadMatch, provideActiveGame, provideMatchStorage } from '@match';
import { openOnlineRoom, provideOnlineRoom } from '@online';

/** What a game brings to its routes. */
export interface GameRouteSetup {
  readonly id: GameId;
  /** The game's page, loaded with its route. */
  readonly page: () => Promise<Type<unknown>>;
  /** Its store: the match the app around the game reads. */
  readonly store: ProviderToken<MatchApi> & Type<unknown>;
  /** Its session and opponent (the computer's Worker), new with each route. */
  readonly session: () => (Provider | EnvironmentProviders)[];
  /** The game's own routes besides playing it here and online (Super 3T's challenges). */
  readonly extra?: Routes;
}

/**
 * Every game's routes, under `/<id>`. Played here: the saved game read before the page renders (so
 * it fades in already in place) and every change saved. Online by invitation (`online/:roomId`):
 * the room on the server is the other player, and nothing is saved here. On both, the store, the
 * session and the opponent live and die with the route, and the history opens as a ticket over the
 * game, which stays as it is.
 */
export function gameRoutes({ id, page, store, session, extra = [] }: GameRouteSetup): Routes {
  const over = { children: [{ path: '', children: [] }, historyRoute(id)] };
  return [
    {
      path: '',
      loadComponent: page,
      resolve: { saved: preloadMatch(id) },
      providers: [...session(), provideMatchStorage(id), store, provideActiveGame(id, store)],
      ...over,
    },
    {
      path: 'online/:roomId',
      loadComponent: page,
      resolve: { roomId: openOnlineRoom },
      providers: [...session(), provideOnlineRoom(id), store, provideActiveGame(id, store)],
      ...over,
    },
    ...extra,
  ];
}
