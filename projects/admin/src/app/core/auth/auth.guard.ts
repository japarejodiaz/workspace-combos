import { inject }
  from '@angular/core';

import {
  CanActivateFn,
  Router,
} from '@angular/router';

import { TokenService }
  from './token.service';

export const authGuard:
  CanActivateFn = () => {

  const router =
    inject(
      Router,
    );

  const tokenService =
    inject(
      TokenService,
    );

  return tokenService.isAuthenticated()
    ? true
    : router.createUrlTree(['/login']);

};
