import type { Routes } from '@angular/router';

/** Under /account: the profile, and the page an emailed link opens. */
export const PROFILE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./profile-page/profile-page').then((m) => m.ProfilePage),
  },
  { path: 'link', loadComponent: () => import('./link-page/link-page').then((m) => m.LinkPage) },
];
