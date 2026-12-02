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

  form = this.fb.group({

    username: [

      '',

      [
        Validators.required,
        // Validators.email,
      ],

    ],

    password: [

      '',

      Validators.required,

    ],

  });

  ngOnInit(): void {

    if (
      this.tokenService
        .isAuthenticated()
    ) {

      this.router.navigateByUrl(
        '/dashboard',
      );

    }

  }

  login(): void {

    console.log(
      'LOGIN EJECUTADO'
    );

    if (
      this.form.invalid
    ) {
      console.log(
        'FORMULARIO INVALIDO'
      );

      this.form.markAllAsTouched();

      console.log(
        this.form.value,
      );

      console.log(
        this.form.errors,
      );

      console.log(
        this.form.controls.username.errors,
      );

      console.log(
        this.form.controls.password.errors,
      );

      return;

    }

    this.loading = true;

    this.error = '';

    const request =
      this.form.getRawValue() as LoginRequest;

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

          console.log(
            'TOKEN GUARDADO'
          );

          setTimeout(() => {

            this.router.navigateByUrl(
              '/dashboard',
            );

          }, 100);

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
