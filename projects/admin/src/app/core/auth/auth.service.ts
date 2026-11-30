import { Injectable }
  from '@angular/core';

import { HttpClient }
  from '@angular/common/http';

import {
  Observable,
} from 'rxjs';

import { environment }
  from '../../../environments/environment';

import { LoginRequest }
  from '../../features/auth/models/login-request.model';

import { LoginResponse }
  from '../../features/auth/models/login-response.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  constructor(

    private readonly http:
    HttpClient,

  ) {}

  login(
    request: LoginRequest,
  ): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(

      `${environment.apiUrl}/auth/login`,

      request,

    );

  }

}
