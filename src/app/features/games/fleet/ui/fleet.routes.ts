import type { Routes } from '@angular/router';
import { provideFleetMatch } from '@fleet/session';
import { FleetStore } from '@fleet/state';
import { gameRoutes } from '@games';

/** Ship Sink's routes, under `/fleet`. Online, the room sends this seat only its view of the game. */
export const FLEET_ROUTES: Routes = gameRoutes({
  id: 'fleet',
  page: () => import('./fleet-page/fleet-page').then((m) => m.FleetPage),
  store: FleetStore,
  session: () => [provideFleetMatch()],
});
