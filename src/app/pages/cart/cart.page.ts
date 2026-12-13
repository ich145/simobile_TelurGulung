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
  ) {}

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
    if (this.isLoading) return;

    var items = this.cartService.getCartItems().map((item) => ({
      ...item,
      product: { ...item.product },
    }));

    if (items.length === 0) {
      return;
    }

    if (this.namaPelanggan.trim() === '') {
      alert('Nama pelanggan wajib diisi.');
      return;
    }

    var total = this.cartService.getTotal();
    var stokBerhasilDikurangi: CartItem[] = [];

    this.isLoading = true;
    this.cdr.markForCheck();

    // Mengembalikan stok jika checkout gagal
    const rollbackStok = (index: number) => {
      if (index < 0) {
        this.isLoading = false;
        this.cdr.markForCheck();

        alert('Checkout gagal. Stok berhasil dikembalikan.');
        return;
      }

      var item = stokBerhasilDikurangi[index];

      this.productService
        .tambahStokOnline(item.product.id, item.quantity)
        .subscribe({
          next: () => {
            rollbackStok(index - 1);
          },
          error: (error) => {
            console.error('Rollback gagal:', error);

            this.isLoading = false;
            this.cdr.markForCheck();

            alert(
              'Checkout gagal. Ada stok yang gagal dikembalikan. Periksa stok di server.',
            );
          },
        });
    };

    // Mengurangi stok produk satu per satu
    const kurangiStok = (index: number) => {
      // Semua stok berhasil dikurangi
      if (index >= items.length) {
        // Simpan transaksi ke server
        this.transactionService
          .addTransaction(items, total, {
            nama: this.namaPelanggan.trim(),
            noHp: this.noHpPelanggan,
          })
          .subscribe({
            next: () => {
              this.cartService.clearCart();

              this.namaPelanggan = '';
              this.noHpPelanggan = '';

              this.isLoading = false;
              this.cdr.markForCheck();

              alert('Transaksi berhasil disimpan!');
            },
            error: (error) => {
              console.error('Gagal menyimpan transaksi:', error);
              rollbackStok(stokBerhasilDikurangi.length - 1);
            },
          });

        return;
      }

      var item = items[index];

      this.productService
        .kurangiStokOnline(item.product.id, item.quantity)
        .subscribe({
          next: () => {
            stokBerhasilDikurangi.push(item);

            // Lanjut ke produk berikutnya
            kurangiStok(index + 1);
          },
          error: (error) => {
            console.error('Gagal mengurangi stok:', error);

            if (stokBerhasilDikurangi.length === 0) {
              this.isLoading = false;
              this.cdr.markForCheck();
              alert('Checkout gagal. Stok produk tidak mencukupi.');
            } else {
              rollbackStok(stokBerhasilDikurangi.length - 1);
            }
          },
        });
    };

    // Mulai proses checkout
    kurangiStok(0);
  }
}
