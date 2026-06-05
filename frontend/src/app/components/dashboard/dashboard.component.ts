import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { CartService } from '../../services/cart.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard',
  template: `
    <!-- Hero Banner -->
    <div class="relative bg-tech-slate text-white mb-8 overflow-hidden rounded-lg shadow-lg">
      <div class="absolute inset-0 bg-gradient-to-r from-tech-slate to-transparent z-10"></div>
      <img src="https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&q=80&w=1200" alt="Tech Banner" class="absolute inset-0 w-full h-full object-cover opacity-60">
      <div class="relative z-20 p-8 md:p-16 max-w-2xl">
        <h1 class="text-4xl md:text-5xl font-bold mb-4 text-tech-amber">Power Up Your IT Infrastructure</h1>
        <p class="text-lg md:text-xl mb-6 text-gray-200">Shop top-tier laptops, servers, and networking gear at unbeatable prices for professionals.</p>
        <button class="bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-bold py-3 px-8 rounded-full shadow-md transition-all duration-200 hover:-translate-y-1">
          Shop Now
        </button>
      </div>
    </div>

    <!-- Category Grid (Amazon inspired info-dense cards) -->
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold text-gray-800">Shop by Category</h2>
      <button *ngIf="selectedCategoryId" (click)="clearFilter()" class="text-sm text-blue-600 hover:underline">Clear Filter</button>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      <div *ngFor="let cat of categories.slice(0, 4)" (click)="filterByCategory(cat.id)" [ngClass]="{'border-amazon-accent ring-2 ring-amazon-accent': selectedCategoryId === cat.id}" class="bg-white p-6 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer flex flex-col items-center justify-center h-48">
        <h3 class="font-bold text-xl text-tech-blue mb-2">{{ cat.name }}</h3>
        <p class="text-sm text-gray-500 text-center line-clamp-2">{{ cat.description }}</p>
        <a class="mt-auto text-sm font-semibold text-amazon-accent hover:underline">See more</a>
      </div>
    </div>

    <!-- Featured Products -->
    <h2 class="text-2xl font-bold mb-4 text-gray-800">Recommended for You</h2>
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
      <!-- Product Card -->
      <div *ngFor="let p of products" [routerLink]="['/product', p.slug]" class="bg-white p-4 rounded shadow-sm border border-gray-200 flex flex-col hover:border-amazon-accent transition-colors relative group cursor-pointer">
        <!-- Wishlist Toggle -->
        <button (click)="$event.stopPropagation()" class="absolute top-2 right-2 text-gray-400 hover:text-red-500 transition-colors z-10">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
        
        <!-- Image -->
        <div class="h-40 bg-white mb-4 rounded flex justify-center items-center overflow-hidden">
           <img *ngIf="p.image_url" [src]="p.image_url" [alt]="p.name" class="max-h-full max-w-full object-contain">
           <svg *ngIf="!p.image_url" xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
           </svg>
        </div>
        
        <!-- Product Details -->
        <h3 class="text-sm font-medium text-tech-blue hover:text-orange-600 cursor-pointer line-clamp-2 mb-1" title="{{ p.name }}">{{ p.name }}</h3>
        
        <!-- Ratings placeholder -->
        <div class="flex items-center space-x-1 mb-2">
          <svg class="w-4 h-4 text-amazon-accent" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
          <svg class="w-4 h-4 text-amazon-accent" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
          <svg class="w-4 h-4 text-amazon-accent" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
          <span class="text-xs text-blue-500 hover:text-orange-600 hover:underline cursor-pointer ml-1">42</span>
        </div>
        
        <!-- Price -->
       <span class="text-xl font-bold">$ {{ p.price }}</span>
<span class="text-xs text-gray-500 ml-2 line-through">
  $ {{ (p.price * 1.2).toFixed(2) }}
</span>
        
        <!-- Action Button -->
        <button (click)="addToCart($event, p)" class="mt-auto w-full bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-semibold py-1.5 text-sm rounded-full shadow-sm transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 relative z-10">
          Add to Cart
        </button>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  products: any[] = []; categories: any[] = [];
  selectedCategoryId: number | null = null;
  searchQuery: string = '';
  get isAdmin() { return this.auth.isAdmin(); }
  
  constructor(private api: ApiService, private auth: AuthService, private router: Router, private route: ActivatedRoute, private cartService: CartService) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['search'] || '';
      this.loadProducts();
    });
    this.api.get('categories').subscribe(res => this.categories = res.data.data || res.data);
  }

  loadProducts() {
    let endpoint = 'products';
    if (this.selectedCategoryId) {
      endpoint = `products?category_id=${this.selectedCategoryId}`;
      if (this.searchQuery) {
        endpoint += `&search=${this.searchQuery}`;
      }
    } else if (this.searchQuery) {
      endpoint = `products?search=${this.searchQuery}`;
    }
    this.api.get(endpoint).subscribe(res => this.products = res.data.data || res.data);
  }

  filterByCategory(categoryId: number) {
    this.selectedCategoryId = categoryId;
    this.loadProducts();
  }

  clearFilter() {
    this.selectedCategoryId = null;
    this.loadProducts();
  }

  addToCart(event: Event, product: any) {
    event.stopPropagation();
    this.cartService.addToCart(product);
    Swal.fire('Added!', `${product.name} added to cart!`, 'success');
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}