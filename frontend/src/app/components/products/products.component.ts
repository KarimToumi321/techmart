  import { Component, OnInit } from '@angular/core';
  import { ApiService } from '../../services/api.service';

  @Component({
    selector: 'app-products',
    template: `
      <div class="p-4 md:p-8 bg-gray-50 min-h-screen">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-800">Manage Products</h2>
        </div>
        
        <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
          <h3 class="text-lg font-medium text-gray-700 mb-4">{{ isEdit ? 'Edit Product' : 'Create New Product' }}</h3>
          <form (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div class="col-span-1 lg:col-span-2">
              <label class="block text-xs font-medium text-gray-500 mb-1">Product Name</label>
              <input class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" [(ngModel)]="current.name" name="name" placeholder="Product Name" required>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">SKU</label>
              <input class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" [(ngModel)]="current.sku" name="sku" placeholder="SKU" required>
            </div>
            <div class="col-span-1 lg:col-span-3">
              <label class="block text-xs font-medium text-gray-500 mb-1">Description</label>
              <textarea class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" [(ngModel)]="current.description" name="description" placeholder="Description" rows="3"></textarea>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Price</label>
              <input class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" type="number" step="0.01" [(ngModel)]="current.price" name="price" placeholder="Price" required>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Sale Price</label>
              <input class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" type="number" step="0.01" [(ngModel)]="current.sale_price" name="sale_price" placeholder="Sale Price">
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Stock</label>
              <input class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent" type="number" [(ngModel)]="current.stock" name="stock" placeholder="Stock" required>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Category</label>
              <select class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-amazon-accent bg-white" [(ngModel)]="current.category_id" name="category_id" required>
                <option value="" disabled selected>Select Category</option>
                <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">Product Image</label>
              <input type="file" (change)="onFileSelected($event)" accept="image/*" class="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none bg-white">
            </div>
            <div class="flex items-center space-x-4 mt-6">
              <label class="flex items-center">
                <input type="checkbox" [(ngModel)]="current.is_active" name="is_active" class="mr-2 rounded text-amazon-accent focus:ring-amazon-accent">
                <span class="text-sm text-gray-700">Active</span>
              </label>
              <label class="flex items-center">
                <input type="checkbox" [(ngModel)]="current.is_featured" name="is_featured" class="mr-2 rounded text-amazon-accent focus:ring-amazon-accent">
                <span class="text-sm text-gray-700">Featured</span>
              </label>
            </div>
            <div class="col-span-1 md:col-span-2 lg:col-span-3 mt-2 flex gap-3">
              <button type="submit" class="bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-medium py-2 px-6 rounded shadow-sm transition-colors">{{ isEdit ? 'Update' : 'Create Product' }}</button>
              <button *ngIf="isEdit" type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-6 rounded shadow-sm transition-colors" (click)="reset()">Cancel</button>
            </div>
          </form>
        </div>

        <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-auto">
          <table class="w-full text-left border-collapse whitespace-nowrap">
            <thead>
              <tr class="bg-gray-100 border-b border-gray-200 text-gray-600 text-xs text-left uppercase tracking-wider">
                <th class="p-4 font-semibold">ID</th>
                <th class="p-4 font-semibold w-full">Name</th>
                <th class="p-4 font-semibold">Category</th>
                <th class="p-4 font-semibold">Price</th>
                <th class="p-4 font-semibold">Stock</th>
                <th class="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200 text-sm text-gray-700">
              <tr *ngFor="let p of products" class="hover:bg-gray-50 transition-colors">
                <td class="p-4">{{ p.id }}</td>
                <td class="p-4 font-medium text-gray-900 border-r border-transparent">
                    <div class="truncate max-w-xs" [title]="p.name">{{ p.name }}</div>
                    <div class="text-xs text-gray-400 mt-1 max-w-xs truncate">SKU: {{ p.sku }}</div>
                </td>
                <td class="p-4">
                    <span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">{{ p.category?.name || 'Uncategorized' }}</span>
                </td>
                <td class="p-4 font-medium text-gray-900">\${{ p.price }}</td>
                <td class="p-4">
                    <span [class]="p.stock < 10 ? 'text-red-600 font-semibold' : 'text-green-600 font-semibold'">{{ p.stock }}</span>
                </td>
                <td class="p-4 text-right space-x-2">
                  <button class="text-blue-600 hover:text-blue-800 font-medium bg-blue-50 py-1.5 px-3 rounded hover:bg-blue-100 transition-colors" (click)="edit(p)">Edit</button>
                  <button class="text-red-600 hover:text-red-800 font-medium bg-red-50 py-1.5 px-3 rounded hover:bg-red-100 transition-colors" (click)="delete(p.id)">Delete</button>
                </td>
              </tr>
              <tr *ngIf="products.length === 0">
                <td colspan="6" class="p-8 text-center text-gray-500">No products found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `
  })
  export class ProductsComponent implements OnInit {
    products: any[] = []; categories: any[] = [];
    current: any = { is_active: true, is_featured: false }; isEdit = false;
    selectedFile: File | null = null;

    constructor(private api: ApiService) {}

    ngOnInit() { this.load(); }
    load() { 
      this.api.get('products').subscribe(res => this.products = res.data.data || res.data);
      this.api.get('categories').subscribe(res => this.categories = res.data.data || res.data);
    }

    onFileSelected(event: any) {
      if (event.target.files.length > 0) {
        this.selectedFile = event.target.files[0];
      }
    }
    
    save() {
      const formData = new FormData();
      formData.append('name', this.current.name || '');
      if (this.current.sku) formData.append('sku', this.current.sku);
      if (this.current.description) formData.append('description', this.current.description);
      formData.append('price', this.current.price || '0');
      if (this.current.sale_price) formData.append('sale_price', this.current.sale_price);
      formData.append('stock', this.current.stock || '0');
      if (this.current.category_id) formData.append('category_id', this.current.category_id);
      formData.append('is_active', this.current.is_active ? '1' : '0');
      formData.append('is_featured', this.current.is_featured ? '1' : '0');

      if (this.selectedFile) {
        formData.append('image', this.selectedFile, this.selectedFile.name);
      }

      if (this.isEdit) {
        formData.append('_method', 'PUT');
        this.api.post(`products/${this.current.id}`, formData).subscribe(() => { this.load(); this.reset(); });
      } else {
        this.api.post('products', formData).subscribe(() => { this.load(); this.reset(); });
      }
    }

    edit(p: any) { 
      this.current = { ...p }; 
      this.current.is_active = !!this.current.is_active;
      this.current.is_featured = !!this.current.is_featured;
      this.isEdit = true; 
      this.selectedFile = null;
    }
    delete(id: number) { this.api.delete(`products/${id}`).subscribe(() => this.load()); }
    reset() { this.current = { is_active: true, is_featured: false }; this.isEdit = false; this.selectedFile = null; }
  }