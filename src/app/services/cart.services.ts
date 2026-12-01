import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  cartItems: CartItem[] = [];

  constructor() {
    this.loadCart();
  }

  private saveCart() {
    localStorage.setItem('app_cart', JSON.stringify(this.cartItems));
  }

  private loadCart() {
    var data = localStorage.getItem('app_cart');
    if (data) {
      this.cartItems = JSON.parse(data);
    }
  }

  addToCart(product: Product) {
    var found = false;
    for (var i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].product.id === product.id) {
        if (this.cartItems[i].quantity < product.stok) {
          this.cartItems[i].quantity++;
        } else {
          alert('Stok tidak mencukupi!');
        }
        found = true;
        break;
      }
    }
    if (found === false && product.stok > 0) {
      this.cartItems.push({ product: product, quantity: 1 });
    }
    this.saveCart();
  }

  increaseQuantity(productId: number) {
    for (var i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].product.id === productId) {
        if (this.cartItems[i].quantity < this.cartItems[i].product.stok) {
          this.cartItems[i].quantity++;
        } else {
          alert('Stok tidak mencukupi!');
        }
        break;
      }
    }
    this.saveCart();
  }

  decreaseQuantity(productId: number) {
    for (var i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].product.id === productId) {
        this.cartItems[i].quantity--;
        if (this.cartItems[i].quantity <= 0) {
          this.removeFromCart(productId);
        }
        break;
      }
    }
    this.saveCart();
  }

  removeFromCart(productId: number) {
    var newCartItems: CartItem[] = [];
    for (var i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].product.id !== productId) {
        newCartItems.push(this.cartItems[i]);
      }
    }
    this.cartItems = newCartItems;
    this.saveCart();
  }

  getCartItems(): CartItem[] {
    return this.cartItems;
  }

  getTotal(): number {
    var total = 0;
    for (var i = 0; i < this.cartItems.length; i++) {
      total += this.cartItems[i].product.hargaJual * this.cartItems[i].quantity;
    }
    return total;
  }

  getQuantityInCart(productId: number): number {
    for (var i = 0; i < this.cartItems.length; i++) {
      if (this.cartItems[i].product.id === productId) {
        return this.cartItems[i].quantity;
      }
    }
    return 0;
  }

  clearCart() {
    this.cartItems = [];
    this.saveCart();
  }
}