import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth.service';
import { CartService, CartItem } from './services/cart.service';
import { ApiService } from './services/api.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'webapp';
  get isAdmin() { return this.auth.isAdmin(); }
  get isLoggedIn() { return !!this.auth.getUser(); }

  cartItems: CartItem[] = [];
  cartCount: number = 0;
  isCartOpen: boolean = false;
  searchQuery: string = '';

  constructor(private auth: AuthService, public router: Router, private cartService: CartService, private api: ApiService) {}

  onSearch() {
    if (this.searchQuery.trim()) {
      this.router.navigate(['/dashboard'], { queryParams: { search: this.searchQuery.trim() } });
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  ngOnInit() {
    this.cartService.getCartItems().subscribe(items => {
      this.cartItems = items;
      this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
    });
  }

  toggleCart() {
    this.isCartOpen = !this.isCartOpen;
  }

  removeItem(productId: number) {
    this.cartService.removeFromCart(productId);
  }

  checkout() {
    if (!this.isLoggedIn) {
      this.router.navigate(['/login']);
      this.isCartOpen = false;
      return;
    }

    if (this.cartItems.length === 0) return;
Swal.fire({
      title: 'Are you sure?',
      text: "You are about to purchase these items!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, purchase it!'
    }).then((result) => {
      if (result.isConfirmed) {
        const orderData = {
          items: this.cartItems.map(item => ({
            product_id: item.product.id,
            quantity: item.quantity,
            price: item.product.price
          })),
          payment_method: 'cash',
          shipping_address: 'Default Address'
        };

        this.api.post('orders', orderData).subscribe({
          next: (res) => {
            Swal.fire('Success!', 'Order placed successfully!', 'success');
            this.cartService.clearCart();
            this.isCartOpen = false;
          },
          error: (err) => {
            console.error('Checkout error:', err);
            Swal.fire('Error', 'Failed to place order.', 'error');
          }
        });
      }
    });
  }
}
