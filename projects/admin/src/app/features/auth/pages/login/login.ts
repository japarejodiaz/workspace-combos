import {
  Component,
  OnInit,
  inject,
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { CommonModule }
  from '@angular/common';

import { Router }
  from '@angular/router';

import { AuthService }
  from '../../../../core/auth/auth.service';

import { TokenService }
  from '../../../../core/auth/token.service';

import { LoginRequest }
  from '../../models/login-request.model';

@Component({

  selector: 'app-login',

  standalone: true,

  imports: [

    CommonModule,

    ReactiveFormsModule,

  ],

  templateUrl: './login.html',

  styleUrl: './login.scss',

})


export class LoginComponent implements OnInit {



  private readonly fb =
    inject(FormBuilder);

  private readonly router =
    inject(Router);

  private readonly authService =
    inject(AuthService);

  private readonly tokenService =
    inject(TokenService);

  loading = false;

  error = '';

  form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  ngOnInit(): void {

    if (
      this.tokenService
        .isAuthenticated()
    ) {
      void this.router.navigateByUrl('/dashboard');
    }

  }

  login(): void {

    if (
      this.form.invalid
    ) {
      this.form.markAllAsTouched();
      return;

    }

    this.loading = true;

    this.error = '';

    const request: LoginRequest =
      this.form.getRawValue();

    this.authService
      .login(
        request,
      )
      .subscribe({

        next: response => {

          this.tokenService
            .saveToken(
              response.accessToken,
            );

          void this.router.navigateByUrl('/dashboard');
        },

        error: () => {

          this.loading =
            false;

          this.error =
            'Usuario o contraseña inválidos';

        },

        complete: () => {

          this.loading =
            false;

        },

      });

  }

}
