import { Routes } from '@angular/router';

import { AdminLayoutComponent }
  from './layouts/admin-layout/admin-layout';

import { DashboardComponent }
  from './features/dashboard/pages/dashboard/dashboard';

export const routes: Routes = [

  {
    path: '',

    component:
    AdminLayoutComponent,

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

];
