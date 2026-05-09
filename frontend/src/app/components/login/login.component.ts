import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="min-h-[80vh] flex items-center justify-center">
      <div class="bg-white p-8 rounded-xl shadow-lg border border-gray-100 w-full max-w-md">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-tech-slate">Welcome Back</h2>
          <p class="text-gray-500 mt-2">Sign in to your account</p>
        </div>
        
        <form (ngSubmit)="login()" class="space-y-5">
          <div>
            <label for="email" class="block text-sm font-medium text-tech-slate mb-1">Email Address</label>
            <input id="email" type="email" [(ngModel)]="email" name="email" 
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-tech-blue focus:border-tech-blue outline-none transition-all" 
              placeholder="name@example.com" required>
          </div>
          
          <div>
            <label for="password" class="block text-sm font-medium text-tech-slate mb-1">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password" 
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-tech-blue focus:border-tech-blue outline-none transition-all" 
              placeholder="••••••••" required>
          </div>
          
          <button type="submit" 
            class="w-full pt-2">
            <div class="w-full bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-bold py-3 px-4 rounded-lg transition duration-200 ease-in-out shadow hover:shadow-md text-center">
              Sign In
            </div>
          </button>
        </form>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = ''; password = '';
  constructor(private auth: AuthService, private router: Router) {}
  login() {
    this.auth.login({email: this.email, password: this.password}).subscribe(() => {
      if (this.auth.isAdmin()) {
        this.router.navigate(['/admin/dashboard']);
      } else {
        this.router.navigate(['/dashboard']);
      }
    });
  }
}