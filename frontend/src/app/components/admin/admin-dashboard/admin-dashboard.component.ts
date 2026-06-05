import { Component, OnInit, OnDestroy } from '@angular/core';
import { ApiService } from '../../../services/api.service';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  stats = { revenue: 0, orders: 0, customers: 0, products: 0, ordersByStatus: [], productsByCategory: [] };

  private ordersChart: Chart | null = null;
  private productsChart: Chart | null = null;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.get('admin/dashboard').subscribe({
      next: (res) => {
        this.stats = res;
        setTimeout(() => this.initCharts(), 0);
      },
      error: (err) => console.error(err)
    });
  }

  ngOnDestroy() {
    this.ordersChart?.destroy();
    this.productsChart?.destroy();
  }

  private initCharts() {
    // Orders by Status — Doughnut
    const ordersCanvas = document.getElementById('ordersChart') as HTMLCanvasElement;
    if (ordersCanvas && this.stats.ordersByStatus.length) {
      this.ordersChart = new Chart(ordersCanvas, {
        type: 'doughnut',
        data: {
          labels: this.stats.ordersByStatus.map((o: any) => o.status),
          datasets: [{
            data: this.stats.ordersByStatus.map((o: any) => o.total),
            backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
            borderWidth: 0,
            hoverOffset: 6
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'bottom' }
          }
        }
      });
    }

    // Products by Category — Bar
    const productsCanvas = document.getElementById('productsChart') as HTMLCanvasElement;
    if (productsCanvas && this.stats.productsByCategory.length) {
      this.productsChart = new Chart(productsCanvas, {
        type: 'bar',
        data: {
          labels: this.stats.productsByCategory.map((p: any) => p.name),
          datasets: [{
            label: 'Products',
            data: this.stats.productsByCategory.map((p: any) => p.products_count),
            backgroundColor: '#8B5CF6',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
      });
    }
  }
}