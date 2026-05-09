const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src/app');

function ensureDir(filePath) {
    const dirname = path.dirname(filePath);
    if (!fs.existsSync(dirname)) {
        fs.mkdirSync(dirname, { recursive: true });
    }
}

function write(file, content) {
    const fullPath = path.join(dir, file);
    ensureDir(fullPath);
    fs.writeFileSync(fullPath, content.trim());
}

// 1. Models
write('models/interfaces.ts', `
export interface User { id: number; name: string; email: string; role: string; }
export interface Category { id: number; name: string; slug: string; description: string; is_active: boolean; }
export interface Product { id: number; category_id: number; category?: Category; name: string; price: number; stock: number; is_active: boolean; }
`);

// 2. Services
write('services/auth.service.ts', `
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, tap } from 'rxjs';
import { User } from '../models/interfaces';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:8000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    const user = localStorage.getItem('user');
    if (user) this.currentUserSubject.next(JSON.parse(user));
  }

  login(credentials: any) {
    return this.http.post<any>(\`\${this.apiUrl}/login\`, credentials).pipe(
      tap(res => {
        if (res.success) {
          localStorage.setItem('token', res.data.access_token);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          this.currentUserSubject.next(res.data.user);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.currentUserSubject.next(null);
  }

  getToken() { return localStorage.getItem('token'); }
  getUser() { return this.currentUserSubject.value; }
  isAdmin() { return this.getUser()?.role === 'admin'; }
}
`);

write('services/api.service.ts', `
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private apiUrl = 'http://localhost:8000/api';

  constructor(private http: HttpClient, private auth: AuthService) {}

  private getHeaders() {
    return { headers: new HttpHeaders({ Authorization: \`Bearer \${this.auth.getToken()}\` }) };
  }

  // Generic CRUD
  get(endpoint: string): Observable<any> { return this.http.get(\`\${this.apiUrl}/\${endpoint}\`, this.getHeaders()); }
  post(endpoint: string, data: any): Observable<any> { return this.http.post(\`\${this.apiUrl}/\${endpoint}\`, data, this.getHeaders()); }
  put(endpoint: string, data: any): Observable<any> { return this.http.put(\`\${this.apiUrl}/\${endpoint}\`, data, this.getHeaders()); }
  delete(endpoint: string): Observable<any> { return this.http.delete(\`\${this.apiUrl}/\${endpoint}\`, this.getHeaders()); }
}
`);

// 3. Guards
write('guards/auth.guard.ts', `
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  canActivate(): boolean {
    if (this.auth.getToken()) return true;
    this.router.navigate(['/login']);
    return false;
  }
}
`);

write('guards/admin.guard.ts', `
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class AdminGuard implements CanActivate {
  constructor(private auth: AuthService, private router: Router) {}
  canActivate(): boolean {
    if (this.auth.isAdmin()) return true;
    this.router.navigate(['/dashboard']);
    return false;
  }
}
`);

// 4. Components
write('components/login/login.component.ts', `
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: \`
    <div class="container mt-5">
      <h2>Login</h2>
      <form (ngSubmit)="login()">
        <input class="form-control mb-2" type="email" [(ngModel)]="email" name="email" placeholder="Email" required>
        <input class="form-control mb-2" type="password" [(ngModel)]="password" name="password" placeholder="Password" required>
        <button class="btn btn-primary" type="submit">Login</button>
      </form>
    </div>
  \`
})
export class LoginComponent {
  email = ''; password = '';
  constructor(private auth: AuthService, private router: Router) {}
  login() {
    this.auth.login({email: this.email, password: this.password}).subscribe(() => {
      this.router.navigate(['/dashboard']);
    });
  }
}
`);

write('components/dashboard/dashboard.component.ts', `
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  template: \`
    <div class="container mt-4">
      <div class="d-flex justify-content-between align-items-center">
        <h2>Dashboard</h2>
        <button class="btn btn-danger" (click)="logout()">Logout</button>
      </div>
      <div class="row mt-4">
        <div class="col-md-6" *ngIf="isAdmin">
          <div class="card p-3 shadow-sm">
            <h4>Admin Actions</h4>
            <a routerLink="/categories" class="btn btn-outline-primary m-1">Manage Categories</a>
            <a routerLink="/products" class="btn btn-outline-primary m-1">Manage Products</a>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card p-3 shadow-sm">
            <h4>Store Stats (Visualization)</h4>
            <p>Products available: {{ products.length }}</p>
            <p>Categories: {{ categories.length }}</p>
            <div class="progress">
              <div class="progress-bar bg-success" [style.width.%]="(products.length / 50) * 100">Catalog Size</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  \`
})
export class DashboardComponent implements OnInit {
  products: any[] = []; categories: any[] = [];
  get isAdmin() { return this.auth.isAdmin(); }
  
  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.api.get('products').subscribe(res => this.products = res.data);
    this.api.get('categories').subscribe(res => this.categories = res.data);
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
`);

write('components/categories/categories.component.ts', `
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-categories',
  template: \`
    <div class="container mt-4">
      <h2>Manage Categories</h2>
      <a routerLink="/dashboard" class="btn btn-secondary mb-3">Back to Dashboard</a>
      
      <form (ngSubmit)="save()" class="mb-4 p-3 border rounded">
        <input class="form-control mb-2" [(ngModel)]="current.name" name="name" placeholder="Category Name" required>
        <button type="submit" class="btn btn-success">{{ isEdit ? 'Update' : 'Create' }}</button>
        <button type="button" class="btn btn-light ms-2" (click)="reset()">Cancel</button>
      </form>

      <table class="table table-striped">
        <thead><tr><th>ID</th><th>Name</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let c of categories">
            <td>{{ c.id }}</td><td>{{ c.name }}</td>
            <td>
              <button class="btn btn-sm btn-info me-2" (click)="edit(c)">Edit</button>
              <button class="btn btn-sm btn-danger" (click)="delete(c.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  \`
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
      this.api.put(\`categories/\${this.current.id}\`, this.current).subscribe(() => { this.load(); this.reset(); });
    } else {
      this.current.is_active = true;
      this.api.post('categories', this.current).subscribe(() => { this.load(); this.reset(); });
    }
  }

  edit(c: any) { this.current = { ...c }; this.isEdit = true; }
  delete(id: number) { this.api.delete(\`categories/\${id}\`).subscribe(() => this.load()); }
  reset() { this.current = {}; this.isEdit = false; }
}
`);

write('components/products/products.component.ts', `
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-products',
  template: \`
    <div class="container mt-4">
      <h2>Manage Products</h2>
      <a routerLink="/dashboard" class="btn btn-secondary mb-3">Back to Dashboard</a>
      
      <form (ngSubmit)="save()" class="mb-4 p-3 border rounded row">
        <div class="col-md-4">
          <input class="form-control mb-2" [(ngModel)]="current.name" name="name" placeholder="Product Name" required>
        </div>
        <div class="col-md-4">
          <input class="form-control mb-2" type="number" [(ngModel)]="current.price" name="price" placeholder="Price" required>
        </div>
        <div class="col-md-4">
           <input class="form-control mb-2" [(ngModel)]="current.sku" name="sku" placeholder="SKU" required>
        </div>
        <div class="col-md-4">
          <input class="form-control mb-2" type="number" [(ngModel)]="current.stock" name="stock" placeholder="Stock" required>
        </div>
        <div class="col-md-4">
          <select class="form-control mb-2" [(ngModel)]="current.category_id" name="category_id" required>
            <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
          </select>
        </div>
        <div class="col-md-12 mt-2">
          <button type="submit" class="btn btn-success">{{ isEdit ? 'Update' : 'Create' }}</button>
          <button type="button" class="btn btn-light ms-2" (click)="reset()">Cancel</button>
        </div>
      </form>

      <table class="table table-striped">
        <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of products">
            <td>{{ p.id }}</td><td>{{ p.name }}</td><td>{{ p.category?.name }}</td><td>{{ p.price }}</td>
            <td>
              <button class="btn btn-sm btn-info me-2" (click)="edit(p)">Edit</button>
              <button class="btn btn-sm btn-danger" (click)="delete(p.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  \`
})
export class ProductsComponent implements OnInit {
  products: any[] = []; categories: any[] = [];
  current: any = {}; isEdit = false;

  constructor(private api: ApiService) {}

  ngOnInit() { this.load(); }
  load() { 
    this.api.get('products').subscribe(res => this.products = res.data);
    this.api.get('categories').subscribe(res => this.categories = res.data);
  }
  
  save() {
    if (this.isEdit) {
      this.api.put(\`products/\${this.current.id}\`, this.current).subscribe(() => { this.load(); this.reset(); });
    } else {
      this.current.is_active = true;
      this.api.post('products', this.current).subscribe(() => { this.load(); this.reset(); });
    }
  }

  edit(p: any) { this.current = { ...p }; this.isEdit = true; }
  delete(id: number) { this.api.delete(\`products/\${id}\`).subscribe(() => this.load()); }
  reset() { this.current = {}; this.isEdit = false; }
}
`);

// 5. Update app-routing.module.ts
write('app-routing.module.ts', `
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { ProductsComponent } from './components/products/products.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminGuard } from './guards/admin.guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'categories', component: CategoriesComponent, canActivate: [AuthGuard, AdminGuard] },
  { path: 'products', component: ProductsComponent, canActivate: [AuthGuard, AdminGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
`);

// 6. Update app.module.ts
write('app.module.ts', `
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginComponent } from './components/login/login.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CategoriesComponent } from './components/categories/categories.component';
import { ProductsComponent } from './components/products/products.component';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    DashboardComponent,
    CategoriesComponent,
    ProductsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
`);

// Add Bootstrap to index.html
const indexHtmlPath = path.join(dir, '../index.html');
if (fs.existsSync(indexHtmlPath)) {
    let content = fs.readFileSync(indexHtmlPath, 'utf8');
    if (!content.includes('bootstrap.min.css')) {
        content = content.replace('</head>', '  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">\n</head>');
        fs.writeFileSync(indexHtmlPath, content);
    }
}
