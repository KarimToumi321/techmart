import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  template: `
    <div class="min-h-[80vh] flex items-center justify-center">
      <div class="bg-white p-8 rounded-xl shadow-lg border border-gray-100 w-full max-w-md">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-tech-slate">{{ isLoginMode ? 'Welcome Back' : 'Create an Account' }}</h2>
          <p class="text-gray-500 mt-2">{{ isLoginMode ? 'Sign in to your account' : 'Sign up for a new account' }}</p>
        </div>
        
        <form (ngSubmit)="submit()" class="space-y-5">
          <div *ngIf="!isLoginMode">
            <label for="name" class="block text-sm font-medium text-tech-slate mb-1">Name</label>
            <input id="name" type="text" [(ngModel)]="name" name="name" 
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-tech-blue focus:border-tech-blue outline-none transition-all" 
              placeholder="John Doe" required>
          </div>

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

          <div *ngIf="!isLoginMode">
            <label for="password_confirmation" class="block text-sm font-medium text-tech-slate mb-1">Confirm Password</label>
            <input id="password_confirmation" type="password" [(ngModel)]="password_confirmation" name="password_confirmation" 
              class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-tech-blue focus:border-tech-blue outline-none transition-all" 
              placeholder="••••••••" required>
          </div>
          
          <button type="submit" 
            class="w-full pt-2">
            <div class="w-full bg-amazon-accent hover:bg-amazon-hover text-amazon-dark font-bold py-3 px-4 rounded-lg transition duration-200 ease-in-out shadow hover:shadow-md text-center">
              {{ isLoginMode ? 'Sign In' : 'Sign Up' }}
            </div>
          </button>
        </form>

        <div class="mt-6 text-center">
          <button type="button" (click)="toggleMode()" class="text-tech-blue hover:underline text-sm font-medium">
            {{ isLoginMode ? "Don't have an account? Sign Up" : 'Already have an account? Sign In' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  isLoginMode = true;
  name = '';
  email = '';
  password = '';
  password_confirmation = '';

  constructor(private auth: AuthService, private router: Router) {}

  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
  }

  submit() {
    if (this.isLoginMode) {
      this.auth.login({email: this.email, password: this.password}).subscribe(() => {
        if (this.auth.isAdmin()) {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      });
    } else {
      this.auth.register({
        name: this.name,
        email: this.email,
        password: this.password,
        password_confirmation: this.password_confirmation
      }).subscribe(() => {
        if (this.auth.isAdmin()) {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      });
    }
  }
}