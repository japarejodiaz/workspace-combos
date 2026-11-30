import { Routes } from '@angular/router';

import { AdminLayoutComponent }
  from './layouts/admin-layout/admin-layout';

import { DashboardComponent }
  from './features/dashboard/pages/dashboard/dashboard';
import { LoginComponent }
  from './features/auth/pages/login/login';
import { authGuard }
  from './core/auth/auth.guard';

export const routes: Routes = [

  {
    path: 'login',

    component:
    LoginComponent,
  },

  {
    path: '',

    component:
    AdminLayoutComponent,

    canActivate: [
      authGuard,
    ],

    children: [

      {
        path: '',

        redirectTo:
          'dashboard',

        pathMatch:
          'full',
      },

      {
        path:
          'dashboard',

        component:
        DashboardComponent,
      },

    ],

  },
  {
    path: '**',

    redirectTo:
      'dashboard',
  },


];
