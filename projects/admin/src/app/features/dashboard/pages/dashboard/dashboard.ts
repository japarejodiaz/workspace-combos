import { Component, OnInit } from '@angular/core';
import { CommonModule }
  from '@angular/common';
import { DashboardService }
  from '../../../../core/services/dashboard.service';
import { DashboardSummary }
  from '../../../../core/models/dashboard-summary.model';
import { ActiveQrSale }
  from '../../../../core/models/active-qr-sale.model';


@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
})
export class DashboardComponent
  implements OnInit {

  summary?: DashboardSummary;
  activeQrSales:
    ActiveQrSale[] = [];

  constructor(

    private readonly dashboardService: DashboardService,

  ) {}

  ngOnInit(): void {

    this.loadSummary();
    this.loadActiveQrSales();

  }

  /**
   * Loads the dashboard summary from the dashboard service and updates the component's state.
   * @private
   */

  private loadSummary(): void {

    this.dashboardService
      .getSummary()
      .subscribe({

        next:
          summary => {

            console.log(
            'Dashboard Summary:',  summary,
            );


            this.summary =
              summary;

          },

        error:
          error => {

            console.error(
              error,
            );

          },

      });

  }

  /**
   * Loads the active QR sales from the dashboard service and updates the component's state.
   * @private
   */

  private loadActiveQrSales(): void {

    this.dashboardService
      .getActiveQrSales()
      .subscribe({

        next: sales => {

          this.activeQrSales =
            sales;

        },

        error: error => {

          console.error(
            error,
          );

        },

      });

  }

}
