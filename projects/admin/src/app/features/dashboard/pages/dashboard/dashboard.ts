import { Component, OnInit } from '@angular/core';
import { DashboardService }
  from '../../../../core/services/dashboard.service';
import { DashboardSummary }
  from '../../../../core/models/dashboard-summary.model';
import { CommonModule }
  from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent
  implements OnInit {

  summary?: DashboardSummary;

  constructor(

    private readonly dashboardService: DashboardService,

  ) {}

  ngOnInit(): void {

    this.loadSummary();

  }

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

}
