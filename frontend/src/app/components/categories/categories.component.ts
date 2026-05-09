import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-categories',
  template: `
    <div class="p-4 md:p-8 bg-gray-50 min-h-screen">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">Manage Categories</h2>
      </div>
      
      <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-8">
        <h3 class="text-lg font-medium text-gray-700 mb-4">{{ isEdit ? 'Edit Category' : 'Create New Category' }}</h3>
        <form (ngSubmit)="save()" class="flex flex-col sm:flex-row gap-4 items-start">
          <input class="flex-grow w-full border border-gray-300 rounded px-4 py-2 focus:outline-none focus:border-amazon-accent focus:ring-1 focus:ring-amazon-accent" [(ngModel)]="current.name" name="name" placeholder="Category Name" required>
          <div class="flex gap-2 w-full sm:w-auto">
            <button type="submit" class="bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-medium py-2 px-6 rounded shadow-sm transition-colors whitespace-nowrap">{{ isEdit ? 'Update' : 'Create' }}</button>
            <button *ngIf="isEdit" type="button" class="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-6 rounded shadow-sm transition-colors" (click)="reset()">Cancel</button>
          </div>
        </form>
      </div>

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-gray-100 border-b border-gray-200 text-gray-600 text-sm uppercase tracking-wider">
              <th class="p-4 font-semibold">ID</th>
              <th class="p-4 font-semibold">Name</th>
              <th class="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 text-sm text-gray-700">
            <tr *ngFor="let c of categories" class="hover:bg-gray-50 transition-colors">
              <td class="p-4">{{ c.id }}</td>
              <td class="p-4 font-medium text-gray-900">{{ c.name }}</td>
              <td class="p-4 text-right space-x-2">
                <button class="text-blue-600 hover:text-blue-800 font-medium bg-blue-50 py-1 px-3 rounded hover:bg-blue-100 transition-colors" (click)="edit(c)">Edit</button>
                <button class="text-red-600 hover:text-red-800 font-medium bg-red-50 py-1 px-3 rounded hover:bg-red-100 transition-colors" (click)="delete(c.id)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="categories.length === 0">
              <td colspan="3" class="p-8 text-center text-gray-500">No categories found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class CategoriesComponent implements OnInit {
  categories: any[] = [];
  current: any = {};
  isEdit = false;

  constructor(private api: ApiService) {}

  ngOnInit() { this.load(); }
  load() { this.api.get('categories').subscribe(res => this.categories = res.data); }
  
  save() {
    if (this.isEdit) {
      this.api.put(`categories/${this.current.id}`, this.current).subscribe(() => { this.load(); this.reset(); });
    } else {
      this.current.is_active = true;
      this.api.post('categories', this.current).subscribe(() => { this.load(); this.reset(); });
    }
  }

  edit(c: any) { this.current = { ...c }; this.isEdit = true; }
  delete(id: number) { this.api.delete(`categories/${id}`).subscribe(() => this.load()); }
  reset() { this.current = {}; this.isEdit = false; }
}