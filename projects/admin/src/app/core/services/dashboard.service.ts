import { Injectable }
  from '@angular/core';

import { HttpClient }
  from '@angular/common/http';

import { Observable }
  from 'rxjs';

import { environment }
  from '../../../environments/environment';

import { DashboardSummary }
  from '../models/dashboard-summary.model';

import { ActiveQrSale }
  from '../models/active-qr-sale.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {

  constructor(
    private readonly http:
    HttpClient,
  ) {}

  getSummary():
    Observable<DashboardSummary> {

    return this.http.get<DashboardSummary>(

      `${environment.apiUrl}/dashboard/summary`,

    );

  }

  getActiveQrSales() {

    return this.http.get<
      ActiveQrSale[]
    >(

      `${environment.apiUrl}/dashboard/active-qr-sales`,

    );

  }

}
