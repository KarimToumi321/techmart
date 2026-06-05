import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

export interface CartItem {
  product: any;
  quantity: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  private cartKey = 'cart_guest';

  constructor(private auth: AuthService) {
    this.auth.currentUser$.subscribe(user => {
      this.cartKey = user ? `cart_${user.id}` : 'cart_guest';
      this.loadCart();
    });
  }

  getCartItems() {
    return this.cartSubject.asObservable();
  }

  addToCart(product: any, quantity: number = 1) {
    const existingItem = this.cartItems.find(item => item.product.id === product.id);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.cartItems.push({ product, quantity });
    }
    this.saveCart();
  }

  buyNow(product: any) {
    this.addToCart(product, 1);
    // Ideally this redirects to checkout or cart. 
    // We will handle redirect in the component.
  }

  removeFromCart(productId: number) {
    this.cartItems = this.cartItems.filter(item => item.product.id !== productId);
    this.saveCart();
  }

  updateQuantity(productId: number, quantity: number) {
    const item = this.cartItems.find(item => item.product.id === productId);
    if (item) {
      item.quantity = quantity;
      this.saveCart();
    }
  }

  clearCart() {
    this.cartItems = [];
    this.saveCart();
  }

  private saveCart() {
    localStorage.setItem(this.cartKey, JSON.stringify(this.cartItems));
    this.cartSubject.next(this.cartItems);
  }

  private loadCart() {
    const storedCart = localStorage.getItem(this.cartKey);
    if (storedCart) {
      try {
        this.cartItems = JSON.parse(storedCart);
        this.cartSubject.next(this.cartItems);
      } catch (e) {
        this.cartItems = [];
      }
    } else {
      this.cartItems = [];
      this.cartSubject.next(this.cartItems);
    }
  }
}
