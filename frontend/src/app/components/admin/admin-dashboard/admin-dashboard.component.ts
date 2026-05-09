import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  stats = {
    revenue: 45231.89,
    orders: 124,
    customers: 85,
    products: 42
  };

  ngOnInit() {
    // In a real app, this would fetch from an API like /admin/stats
  }
}
