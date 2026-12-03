import type { Routes } from '@angular/router';

/** Under /games: the catalogue, the launcher's neighbour in the carousel (`deck` 1). */
export const CATALOGUE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./catalogue-page/catalogue-page').then((m) => m.CataloguePage),
    data: { deck: 1 },
  },
];
