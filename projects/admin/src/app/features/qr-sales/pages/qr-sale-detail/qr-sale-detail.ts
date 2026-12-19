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

}
