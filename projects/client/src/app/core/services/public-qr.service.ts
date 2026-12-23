import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment }
  from '../../../environments/environment';

import { PublicConsumption }
  from '../models/public-consumption.model';

@Injectable({
  providedIn: 'root',
})
export class PublicQrService {

  constructor(
    private readonly http: HttpClient,
  ) {}

  getConsumption(
    token: string,
  ): Observable<PublicConsumption> {

    return this.http.get<PublicConsumption>(
      `${environment.apiUrl}/public/qr/${encodeURIComponent(token)}`,
    );
  }
}
