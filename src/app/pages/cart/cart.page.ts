import { ChangeDetectorRef, Component } from '@angular/core';
import { CartService } from '../../services/cart.services';
import { TransactionService } from '../../services/transaction.services';
import { ProductService } from '../../services/product.services';
import { CartItem } from '../../models/cart-item.model';

@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
  standalone: false,
})
export class CartPage {
  isLoading: boolean = false;

  namaPelanggan: string = '';
  noHpPelanggan: string = '';
  constructor(
    private cartService: CartService,
    private transactionService: TransactionService,
    private productService: ProductService,
    private cdr: ChangeDetectorRef,
  ) { }

  ionViewWillEnter() {
    this.cdr.detectChanges();
  }

  getCartItems(): CartItem[] {
    return this.cartService.getCartItems();
  }

  getTotal(): number {
    return this.cartService.getTotal();
  }

  tambahQty(productId: number) {
    this.cartService.increaseQuantity(productId);
  }

  kurangQty(productId: number) {
    this.cartService.decreaseQuantity(productId);
  }

  hapusItem(productId: number) {
    this.cartService.removeFromCart(productId);
  }

  checkout() {
    var items = this.cartService.getCartItems();
    if (items.length === 0) {
      return;
    }
    if (this.namaPelanggan === '') {
      alert('Nama pelanggan wajib diisi.');
      return;
    }
    var total = this.cartService.getTotal();

    this.isLoading = true;
    this.transactionService.addTransaction(items, total, { nama: this.namaPelanggan, noHp: this.noHpPelanggan }).subscribe({
      next: () => {
        for (var i = 0; i < items.length; i++) {
          this.productService.kurangiStok(items[i].product.id, items[i].quantity).subscribe();
        }
        this.cartService.clearCart();
        this.isLoading = false;
        this.cdr.markForCheck();
        this.namaPelanggan = '';
        this.noHpPelanggan = '';
        alert('Transaksi berhasil disimpan!');
      },
      error: () => {
        this.isLoading = false;
        this.cdr.markForCheck();
        alert('Checkout gagal. Periksa koneksi lalu coba lagi.');
      },
    });
  }
}