import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment }
  from '../../../environments/environment';

import { ComboSale }
  from '../models/combo-sale.model';

import { DeliveryLog }
  from '../models/delivery-log.model'

import { QrAccessResponse }
  from '../models/qr-access.model';


export interface ComboSaleFilters {
  status?: 'OPEN' | 'CLOSED';
  saleType?: 'DIRECT' | 'ORDER';
  comboId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class QrSalesService {

  constructor(
    private readonly http: HttpClient,
  ) {}

  /**
   * Get sales with optional filters.
   * @param filters
   */
  getSales(
    filters: ComboSaleFilters = {},
  ): Observable<ComboSale[]> {

    let params = new HttpParams();

    if (filters.status) {
      params = params.set(
        'status',
        filters.status,
      );
    }

    if (filters.saleType) {
      params = params.set(
        'saleType',
        filters.saleType,
      );
    }

    if (filters.comboId) {
      params = params.set(
        'comboId',
        filters.comboId,
      );
    }

    return this.http.get<ComboSale[]>(
      `${environment.apiUrl}/combo-sales`,
      { params },
    );
  }

  /**
   * Get a specific sale by its ID.
   * @param id
   */
  getSaleById(
    id: string,
  ): Observable<ComboSale> {

    return this.http.get<ComboSale>(
      `${environment.apiUrl}/combo-sales/${encodeURIComponent(id)}`,
    );

  }

  /**
   * Get the delivery logs for a specific sale.
   * @param saleId
   */
  getDeliveries(
    saleId: string,
  ): Observable<DeliveryLog[]> {

    return this.http.get<DeliveryLog[]>(
      `${environment.apiUrl}/combo-sales/${encodeURIComponent(saleId)}/deliveries`,
    );

  }

  /**
   * generate QR access for a specific sale.
   * @param saleId
   */

  generateQrAccess(
    saleId: string,
  ): Observable<QrAccessResponse> {

    return this.http.post<QrAccessResponse>(
      `${environment.apiUrl}/combo-sales/${encodeURIComponent(saleId)}/qr-access`,
      {},
    );

  }

  /**
   * Revoke QR access for a specific sale.
   * @param saleId
   */
  revokeQrAccess(
    saleId: string,
  ): Observable<void> {

    return this.http.delete<void>(
      `${environment.apiUrl}/combo-sales/${encodeURIComponent(saleId)}/qr-access`,
    );

  }
}
