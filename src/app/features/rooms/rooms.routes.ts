import type { Routes } from '@angular/router';

/** Under /rooms: the list of this device's rooms. */
export const ROOMS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./rooms-page/rooms-page').then((m) => m.RoomsPage) },
];
