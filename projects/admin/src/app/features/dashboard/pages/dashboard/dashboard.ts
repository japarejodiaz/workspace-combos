import { Component, OnInit } from '@angular/core';
import { CommonModule }
  from '@angular/common';
import { DashboardService }
  from '../../../../core/services/dashboard.service';
import { DashboardSummary }
  from '../../../../core/models/dashboard-summary.model';
import { ActiveQrSale }
  from '../../../../core/models/active-qr-sale.model';
import {
  ChangeDetectorRef,
} from '@angular/core';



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
  activeQrSales:  ActiveQrSale[] = [];
  loadingSummary = true;
  loadingSales = true;


  public readonly debugId = Math.random().toString(36).substring(2, 15);

  constructor(

    private readonly dashboardService: DashboardService,
    private readonly cdr: ChangeDetectorRef,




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

            if (!summary) {

              console.warn(
                'SUMMARY VACIO IGNORADO'
              );

              return;

            }

            this.summary =
              summary;

            this.cdr.detectChanges();

            this.loadingSummary =
              false;

          },

        error:
          error => {

            console.error(
              error,
            );

            this.loadingSummary =
              false;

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

          if (!sales?.length) {

            console.warn(
              'ACTIVE SALES VACIO IGNORADO'
            );

            return;

          }

          this.activeQrSales =
            sales;

          this.cdr.detectChanges();

          this.loadingSales =
            false;

        },

        error: error => {

          console.error(
            error,
          );

          this.loadingSales =
            false;

        },

      });

  }

}
