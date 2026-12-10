import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { DashboardSummary } from '../../../../core/models/dashboard-summary.model';
import { ActiveQrSale } from '../../../../core/models/active-qr-sale.model';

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
  activeQrSales: ActiveQrSale[] = [];
  loadingSummary = true;
  loadingSales = true;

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
        next: summary => {
          this.summary = summary;
          this.loadingSummary = false;
          this.cdr.markForCheck();
        },
        error: error => {
          console.error('Error al cargar el resumen del dashboard', error);
          this.loadingSummary = false;
          this.cdr.markForCheck();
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
          this.activeQrSales = sales ?? [];
          this.loadingSales = false;
          this.cdr.markForCheck();
        },
        error: error => {
          console.error('Error al cargar las ventas QR activas', error);
          this.loadingSales = false;
          this.cdr.markForCheck();
        },
      });
  }
}
