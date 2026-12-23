import { Routes } from '@angular/router';

import { QrConsumptionComponent }
  from './features/qr/pages/qr-consumption/qr-consumption';

export const routes: Routes = [
  {
    path: 'q/:token',
    component: QrConsumptionComponent,
  },
];
