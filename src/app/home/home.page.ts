import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ProductService } from '../services/product.services';
import { TransactionService } from '../services/transaction.services';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  totalProduk: number = 0;
  totalTransaksiHariIni: number = 0; // Frekuensi Transaksi
  totalPenjualanHariIni: number = 0; // Total Nominal Rp
  produkTerlaris: string = '-';
  today: Date = new Date();

  constructor(
    private productService: ProductService,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.refreshDashboardData();
  }

  // WAJIB: dipanggil setiap kali Tab Dashboard dibuka
  ionViewDidEnter() {
    this.refreshDashboardData();
  }

  refreshDashboardData() {
    this.today = new Date();

    // 1. Jumlah jenis produk
    this.productService.getProducts().subscribe({
      next: (listBarang) => {
        this.totalProduk = listBarang.length;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil jumlah produk:', error);
      },
    });

    // 2. Jumlah transaksi & total Rp hari ini dari TransactionService
    this.transactionService.getTodayCount().subscribe({
      next: (count) => {
        this.totalTransaksiHariIni = count;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil jumlah transaksi:', error);
      },
    });

    this.transactionService.getTotalHariIni().subscribe({
      next: (total) => {
        this.totalPenjualanHariIni = total;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil total penjualan:', error);
      },
    });

    this.transactionService.getProdukTerlaris().subscribe({
      next: (nama) => {
        this.produkTerlaris = nama;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil produk terlaris:', error);
      },
    });
  }
}
