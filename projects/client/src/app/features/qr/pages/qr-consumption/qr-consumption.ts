import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { PublicQrService }
  from '../../../../core/services/public-qr.service';

import { PublicConsumption }
  from '../../../../core/models/public-consumption.model';

@Component({
  selector: 'app-qr-consumption',
  standalone: true,
  templateUrl: './qr-consumption.html',
  styleUrls: ['./qr-consumption.scss'],
})
export class QrConsumptionComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly qrService = inject(PublicQrService);

  private readonly cdr = inject(ChangeDetectorRef);

  consumption: PublicConsumption | null = null;

  loading = true;

  error = '';

  ngOnInit(): void {

    const token = this.route.snapshot.paramMap.get('token');

    if (!token) {
      this.error = 'Código QR inválido.';
      this.loading = false;
      return;
    }

    this.loadConsumption(token);
  }

  private loadConsumption(token: string): void {

    this.loading = true;
    this.error = '';

    this.qrService
      .getConsumption(token)
      .subscribe({

        next: response => {

          this.consumption = response;

          this.loading = false;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Error al consultar consumo QR',
            error.status,
          );

          this.error =
            'Este código QR no está disponible o ha expirado.';

          this.loading = false;

          this.cdr.markForCheck();
        },

      });
  }
}
