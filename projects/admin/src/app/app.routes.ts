import { Routes } from '@angular/router';

import { AdminLayoutComponent }
  from './layouts/admin-layout/admin-layout';

import { DashboardComponent }
  from './features/dashboard/pages/dashboard/dashboard';
import { LoginComponent }
  from './features/auth/pages/login/login';
import { authGuard } from './core/auth/auth.guard';
import { QrSalesListComponent } from './features/qr-sales/pages/qr-sales-list/qr-sales-list';
import { ProductListComponent } from './features/products/pages/product-list/product-list';

import { InventoryListComponent } from './features/inventory/pages/inventory-list/inventory-list'
import { QrSaleDetailComponent }
  from './features/qr-sales/pages/qr-sale-detail/qr-sale-detail';
import { QrConsumptionComponent }
  from './features/qr/pages/qr-consumption/qr-consumption';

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
      {
        path:
          'qr-sales',

        component:
        QrSalesListComponent,
      },
      {
        path: 'products',
        component: ProductListComponent,
      },
      {
        path: 'qr-sales/:id',
        component: QrSaleDetailComponent,
      },
      {
        path: 'inventory',
        component: InventoryListComponent,
      },

    ],

  },
  {
    path: '**',

    redirectTo:
      'dashboard',
  }


];
