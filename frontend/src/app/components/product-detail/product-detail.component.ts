import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.css']
})
export class ProductDetailComponent implements OnInit {
  product: any = null;
  loading: boolean = true;
  error: string | null = null;
  quantity: number = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    private cartService: CartService,
    private auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      // Assuming 'id' is actually the slug based on the backend routing
      this.api.get(`products/${id}`).subscribe({
        next: (res) => {
          this.product = res.data;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.error = 'Product not found or failed to load.';
          this.loading = false;
        }
      });
    } else {
      this.error = 'Invalid product ID.';
      this.loading = false;
    }
  }

  addToCart(): void {
    if (this.product) {
       this.cartService.addToCart(this.product, Number(this.quantity));
       Swal.fire('Added!', `${this.product.name} (x${this.quantity}) added to cart!`, 'success');
    }
  }

  buyNow(): void {
    if (this.product) {
       if (!this.auth.getUser()) {
         this.router.navigate(['/login']);
         return;
       }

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
             items: [{
               product_id: this.product.id,
               quantity: Number(this.quantity),
               price: this.product.price
             }],
             payment_method: 'cash',
             shipping_address: 'Default Address'
           };
           
           this.api.post('orders', orderData).subscribe({
             next: (res) => {
               Swal.fire('Success!', 'Order placed successfully!', 'success');
               this.router.navigate(['/dashboard']);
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

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
