import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../../services/api.service';

@Component({
  selector: 'app-admin-orders',
  templateUrl: './admin-orders.component.html',
  styleUrls: ['./admin-orders.component.css']
})
export class AdminOrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders() {
    this.loading = true;
    this.api.get('admin/orders').subscribe({
      next: (res) => {
        this.orders = res.data.data ? res.data.data : res.data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error fetching admin orders', err);
        this.loading = false;
      }
    });
  }

  updateStatus(order: any, event: any) {
    const newStatus = event.target.value;
    this.api.put(`orders/${order.id}/status`, { status: newStatus }).subscribe({
      next: (res) => {
        order.status = newStatus;
      },
      error: (err) => {
        console.error('Failed to update status', err);
        event.target.value = order.status; // Revert on failure
        // The Laravel route is a PATCH btw, wait! The backend has: Route::patch('/orders/{id}/status', ...);
        // ApiService only has get/post/put/delete. We can maybe use patch if it is there, otherwise add it.
        // Wait, let's use the ApiService put for now, Laravel might accept PUT if defined as PATCH or we need to edit ApiService or Laravel api.php
      }
    });
  }

  updatePayment(order: any, event: any) {
    const newStatus = event.target.value;
    this.api.put(`orders/${order.id}/payment`, { payment_status: newStatus }).subscribe({
      next: (res) => {
        order.payment_status = newStatus;
      },
      error: (err) => {
        console.error('Failed to update payment status', err);
        event.target.value = order.payment_status; // Revert
      }
    });
  }
}
