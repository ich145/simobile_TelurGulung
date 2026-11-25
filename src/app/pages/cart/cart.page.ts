import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CartService } from '../../services/cart.services';
import { TransactionService } from '../../services/transaction.services';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false,
})
export class CartPage implements OnInit {
  cartItems: CartItem[] = [];
  total: number = 0;

  alertButtons = ['OK'];

  constructor(
    private cartService: CartService,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.refreshCart();
  }

  ionViewDidEnter() {
    this.refreshCart();
  }

  refreshCart() {
    this.cartItems = this.cartService.getCartItems();
    this.total = this.cartService.getTotal();
    this.cdr.markForCheck();
  }

  getTotal(): number {
    return this.cartService.getTotal();
  }

  getCartItems(): CartItem[] {
    return this.cartService.getCartItems();
  }

  tambahQty(productId: number) {
    this.cartService.increaseQuantity(productId);
    this.refreshCart();
  }

  kurangQty(productId: number) {
    this.cartService.decreaseQuantity(productId);
    this.refreshCart();
  }

  hapusItem(productId: number) {
    this.cartService.removeFromCart(productId);
    this.refreshCart();
  }

  checkout() {
    const items = this.cartService.getCartItems();
    const total = this.cartService.getTotal();

    if (items.length === 0) {
      return;
    }

    this.transactionService.addTransaction(items, total).subscribe({
      next: (transaction) => {
        console.log('Transaksi berhasil disimpan:', transaction);

        this.cartService.clearCart();
        this.refreshCart();
        this.cdr.markForCheck();

        alert('Transaksi berhasil disimpan!');
      },
      error: (error) => {
        console.error('Gagal menyimpan transaksi:', error);

        alert('Checkout gagal. Silakan coba lagi.');
      },
    });
  }
}
