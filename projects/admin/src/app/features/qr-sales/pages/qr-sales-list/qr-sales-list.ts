import {
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  QrSalesService,
  ComboSaleFilters,
} from '../../../../core/services/qr-sales.service';

import { ComboSale }
  from '../../../../core/models/combo-sale.model';

type SaleType = 'ALL' | 'DIRECT' | 'ORDER';

type SaleStatus = 'ALL' | 'OPEN' | 'CLOSED';

@Component({
  selector: 'app-qr-sales-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './qr-sales-list.html',
  styleUrls: ['./qr-sales-list.scss'],
})
export class QrSalesListComponent implements OnInit {

  sales: ComboSale[] = [];

  loading = true;

  error = '';

  selectedSaleType: SaleType = 'ALL';

  selectedStatus: SaleStatus = 'OPEN';

  lastRefresh: Date | null = null;

  constructor(
    private readonly qrSalesService: QrSalesService,
    private readonly cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadSales();
  }

  loadSales(): void {

    this.loading = true;
    this.error = '';

    const filters: ComboSaleFilters = {};

    if (this.selectedSaleType !== 'ALL') {
      filters.saleType = this.selectedSaleType;
    }

    if (this.selectedStatus !== 'ALL') {
      filters.status = this.selectedStatus;
    }

    this.qrSalesService
      .getSales(filters)
      .subscribe({

        next: sales => {

          this.sales = [...(sales ?? [])]
            .sort(
              (a, b) =>
                b.pendingUnits - a.pendingUnits,
            );

          this.lastRefresh = new Date();

          this.loading = false;

          this.cdr.markForCheck();
        },

        error: error => {

          console.error(
            'Error al cargar ventas QR',
            error,
          );

          this.error =
            'No fue posible cargar las ventas QR.';

          this.loading = false;

          this.cdr.markForCheck();
        },

      });
  }

  changeSaleType(type: SaleType): void {

    if (this.selectedSaleType === type) {
      return;
    }

    this.selectedSaleType = type;

    this.loadSales();
  }

  changeStatus(status: SaleStatus): void {

    if (this.selectedStatus === status) {
      return;
    }

    this.selectedStatus = status;

    this.loadSales();
  }

  get totalSales(): number {
    return this.sales.length;
  }

  get totalPendingUnits(): number {

    return this.sales.reduce(
      (total, sale) =>
        total + sale.pendingUnits,
      0,
    );
  }

  get totalPurchasedUnits(): number {

    return this.sales.reduce(
      (total, sale) =>
        total + sale.totalUnits,
      0,
    );
  }

  get totalDeliveredUnits(): number {

    return this.sales.reduce(
      (total, sale) =>
        total + sale.deliveredUnits,
      0,
    );
  }

  get directSales(): number {

    return this.sales.filter(
      sale => sale.saleType === 'DIRECT',
    ).length;
  }

  get orderSales(): number {

    return this.sales.filter(
      sale => sale.saleType === 'ORDER',
    ).length;
  }

}
