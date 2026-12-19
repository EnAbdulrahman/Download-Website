import { Routes } from '@angular/router';
import { AppReleases } from './pages/app-releases/app-releases';
import { AdminReleases } from './pages/admin-releases/admin-releases';
import { DownloadPage } from './pages/download-page/download-page';
import { SignInPage } from './pages/sign-in/sign-in';

export const appRoutes: Routes = [
  {
    path: '',
    component: DownloadPage,
    title: 'Forma — Get the app',
  },
  {
    path: 'signin',
    component: SignInPage,
    title: 'Forma — Sign in',
  },
  {
    path: 'admin/releases',
    component: AdminReleases,
    title: 'Forma — Manage releases',
  },
  {
    path: 'releases',
    component: AppReleases,
    title: 'Forma — App releases',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
