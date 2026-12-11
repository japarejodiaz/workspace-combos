import {
  ChangeDetectorRef,
  Component,
  OnInit,
} from '@angular/core';

import {
  CommonModule,
} from '@angular/common';

import {
  DashboardService,
} from '../../../../core/services/dashboard.service';

import {
  ActiveQrSale,
} from '../../../../core/models/active-qr-sale.model';

@Component({

  selector:
    'app-qr-sales-list',

  standalone: true,

  imports: [
    CommonModule,
  ],

  templateUrl:
    './qr-sales-list.html',

  styleUrls:
    ['./qr-sales-list.scss'],

})

export class QrSalesListComponent
  implements OnInit {

  sales:
    ActiveQrSale[] = [];

  loading =
    true;
  selectedSaleType =
    'ALL';

  constructor(

    private readonly dashboardService:
                      DashboardService,

    private readonly cdr:
                      ChangeDetectorRef,

  ) {
    console.log(
      'QR SALES COMPONENT'
    );
  }

  ngOnInit(): void {

    this.loadSales();

  }

  private loadSales(): void {

    console.log('Loading active QR sales...');

    this.dashboardService
      .getActiveQrSales()
      .subscribe({

        next: sales => {

          this.sales =

            [...(sales ?? [])]

              .sort(

                (a, b) =>

                  b.pendingUnits -

                  a.pendingUnits,

              );

          this.loading =
            false;

          this.cdr
            .markForCheck();

        },

        error: error => {

          console.error(
            error,
          );

          this.loading =
            false;

          this.cdr
            .markForCheck();

        },

      });

  }

  get totalSales():
    number {

    return this.sales
      .length;

  }

  get totalPendingUnits():
    number {

    return this.sales
      .reduce(

        (
          total,
          sale,
        ) =>

          total +

          sale.pendingUnits,

        0,

      );

  }

  get directSales():
    number {

    return this.sales
      .filter(

        sale =>

          sale.saleType ===
          'DIRECT',

      )
      .length;

  }

  get orderSales():
    number {

    return this.sales
      .filter(

        sale =>

          sale.saleType ===
          'ORDER',

      )
      .length;

  }


  get filteredSales() {

    if (

      this.selectedSaleType ===

      'ALL'

    ) {

      return this.sales;

    }

    return this.sales.filter(

      sale =>

        sale.saleType ===

        this.selectedSaleType,

    );

  }


}
