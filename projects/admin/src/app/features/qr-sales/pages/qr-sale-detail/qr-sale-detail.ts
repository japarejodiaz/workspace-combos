import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  ActivatedRoute,
  Router,
} from '@angular/router';

import { QrSalesService }
  from '../../../../core/services/qr-sales.service';

import { ComboSale }
  from '../../../../core/models/combo-sale.model';
import { DeliveryLog }
  from '../../../../core/models/delivery-log.model';

import * as QRCode from 'qrcode';

import { environment }
  from '../../../../../environments/environment';

import { QrAccessResponse }
  from '../../../../core/models/qr-access.model';

@Component({
  selector: 'app-qr-sale-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './qr-sale-detail.html',
  styleUrls: ['./qr-sale-detail.scss'],
})
export class QrSaleDetailComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly qrSalesService =
    inject(QrSalesService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  sale: ComboSale | null = null;

  loading = true;

  error = '';

  deliveries: DeliveryLog[] = [];

  loadingDeliveries = true;

  deliveriesError = '';

  qrImage: string | null = null;

  qrAccess: QrAccessResponse | null = null;

  generatingQr = false;

  revokingQr = false;

  qrError = '';

  qrMessage = '';

  ngOnInit(): void {

    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error = 'Identificador de venta inválido';
      this.loading = false;
      return;
    }

    this.loadSale(id);
    this.loadDeliveries(id);
  }

  loadSale(id: string): void {

    this.loading = true;
    this.error = '';

    this.qrSalesService
      .getSaleById(id)
      .subscribe({

        next: sale => {

          this.sale = sale;

          this.loading = false;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Error al consultar venta QR',
            error,
          );

          this.error =
            error.status === 404
              ? 'La venta no fue encontrada.'
              : 'No fue posible cargar la venta.';

          this.loading = false;

          this.cdr.markForCheck();
        },

      });
  }

  goBack(): void {

    this.router.navigateByUrl('/qr-sales');

  }

  private loadDeliveries(saleId: string): void {

    this.loadingDeliveries = true;
    this.deliveriesError = '';

    this.qrSalesService
      .getDeliveries(saleId)
      .subscribe({

        next: deliveries => {

          this.deliveries = [...(deliveries ?? [])]
            .sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            );

          this.loadingDeliveries = false;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Error al cargar historial de entregas',
            error,
          );

          this.deliveriesError =
            'No fue posible cargar el historial de entregas.';

          this.loadingDeliveries = false;

          this.cdr.markForCheck();
        },

      });

  }


  generateQr(): void {

    if (!this.sale || this.generatingQr) {
      return;
    }

    const saleId = this.sale.id;

    const replacingExistingQr =
      this.qrAccess !== null;

    if (replacingExistingQr) {

      const confirmed = window.confirm(
        'Se invalidará el QR anterior. ¿Deseas continuar?',
      );

      if (!confirmed) {
        return;
      }
    }

    this.generatingQr = true;
    this.qrError = '';
    this.qrMessage = '';

    this.qrSalesService
      .generateQrAccess(saleId)
      .subscribe({

        next: async response => {

          // El token se recibe solamente al generarlo.

          this.qrAccess = response;

          const publicUrl =
            `${environment.publicQrBaseUrl}/${encodeURIComponent(response.token)}`;

          try {

            this.qrImage =
              await QRCode.toDataURL(
                publicUrl,
                {
                  width: 320,
                  margin: 2,
                  errorCorrectionLevel: 'M',
                },
              );

            this.qrMessage =
              'Código QR generado correctamente. Descárgalo para conservarlo.';

          } catch (error) {

            console.error(
              'Error al generar imagen QR',
              error,
            );

            this.qrImage = null;

            this.qrError =
              'El acceso se creó, pero no se pudo generar la imagen. Deberás regenerarlo para obtener otro QR.';
          } finally {

            this.generatingQr = false;

            this.cdr.markForCheck();
          }
        },

        error: error => {

          console.error(
            'Error al generar acceso QR',
            error,
          );

          this.qrError =
            'No fue posible generar el acceso QR.';

          this.generatingQr = false;

          this.cdr.markForCheck();
        },

      });
  }


  downloadQr(): void {

    if (!this.qrImage || !this.sale) {
      return;
    }

    const link = document.createElement('a');

    link.href = this.qrImage;

    link.download =
      `combo-${this.sale.comboCode}-${this.sale.id}.png`;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);
  }

  revokeQr(): void {

    if (!this.sale || this.revokingQr) {
      return;
    }

    const confirmed = window.confirm(
      '¿Deseas revocar este QR? El código dejará de funcionar.',
    );

    if (!confirmed) {
      return;
    }

    this.revokingQr = true;
    this.qrError = '';
    this.qrMessage = '';

    this.qrSalesService
      .revokeQrAccess(this.sale.id)
      .subscribe({

        next: () => {

          this.qrImage = null;
          this.qrAccess = null;

          this.qrMessage =
            'El acceso QR fue revocado correctamente.';

          this.revokingQr = false;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Error al revocar QR',
            error,
          );

          this.qrError =
            'No fue posible revocar el acceso QR.';

          this.revokingQr = false;

          this.cdr.markForCheck();
        },

      });
  }

}
