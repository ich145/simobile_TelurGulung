import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';
import { ProductService } from './product.services';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  cartItems: CartItem[] = [];

  constructor(private productService: ProductService) {}

  // Menambahkan produk ke keranjang
  addToCart(product: Product) {
    if (product.stok <= 0) {
      alert('Stok produk habis!');
      return;
    }

    this.productService.kurangiStok(product.id, 1).subscribe({
      next: (updatedProduct) => {
        const found = this.cartItems.find(
          (item) => item.product.id === product.id,
        );

        if (found) {
          found.quantity++;
          found.product = updatedProduct;
        } else {
          this.cartItems.push({
            product: updatedProduct,
            quantity: 1,
          });
        }
      },
      error: (error) => {
        console.error('Gagal mengurangi stok:', error);
      },
    });
  }

  // Menambah jumlah produk dalam keranjang
  increaseQuantity(productId: number) {
    const item = this.cartItems.find(
      (cartItem) => cartItem.product.id === productId,
    );

    if (!item) return;

    if (item.product.stok <= 0) {
      alert('Stok produk tidak mencukupi!');
      return;
    }

    this.productService.kurangiStok(productId, 1).subscribe({
      next: (updatedProduct) => {
        item.quantity++;
        item.product = updatedProduct;
      },
      error: (error) => {
        console.error('Gagal menambah jumlah produk:', error);
      },
    });
  }

  // Mengurangi jumlah produk dalam keranjang
  decreaseQuantity(productId: number) {
    const item = this.cartItems.find(
      (cartItem) => cartItem.product.id === productId,
    );

    if (!item) return;

    if (item.quantity <= 1) {
      this.removeFromCart(productId);
      return;
    }

    this.productService.tambahStok(productId, 1).subscribe({
      next: (updatedProduct) => {
        item.quantity--;
        item.product = updatedProduct;
      },
      error: (error) => {
        console.error('Gagal mengurangi jumlah produk:', error);
      },
    });
  }

  // Menghapus produk dari keranjang
  removeFromCart(productId: number) {
    const item = this.cartItems.find(
      (cartItem) => cartItem.product.id === productId,
    );

    if (!item) return;

    this.productService.tambahStok(productId, item.quantity).subscribe({
      next: () => {
        this.cartItems = this.cartItems.filter(
          (cartItem) => cartItem.product.id !== productId,
        );
      },
      error: (error) => {
        console.error('Gagal menghapus produk dari keranjang:', error);
      },
    });
  }

  // Mengambil isi keranjang
  getCartItems(): CartItem[] {
    return this.cartItems;
  }

  // Menghitung total belanja
  getTotal(): number {
    let total = 0;

    for (const item of this.cartItems) {
      total += item.product.hargaJual * item.quantity;
    }

    return total;
  }

  // Mengosongkan keranjang
  clearCart() {
    this.cartItems = [];
  }
}
