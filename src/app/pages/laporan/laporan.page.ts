import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.services';

@Component({
  selector: 'app-laporan',
  templateUrl: './laporan.page.html',
  styleUrls: ['./laporan.page.scss'],
  standalone: false,
})
export class LaporanPage implements OnInit {
  totalTransaksiHariIni: number = 0;
  totalPenjualanHariIni: number = 0;
  produkTerlaris: string = '-';

  constructor(private transactionService: TransactionService) {}

  ngOnInit() {
    this.refreshReport();
  }

  ionViewWillEnter() {
    this.refreshReport();
  }

  private refreshReport() {
    this.transactionService.getTodayCount().subscribe({
      next: (count) => {
        this.totalTransaksiHariIni = count;
      },
      error: (error) => {
        console.error('Gagal mengambil jumlah transaksi:', error);
      },
    });

    this.transactionService.getTotalHariIni().subscribe({
      next: (total) => {
        this.totalPenjualanHariIni = total;
      },
      error: (error) => {
        console.error('Gagal mengambil total penjualan:', error);
      },
    });

    this.transactionService.getProdukTerlaris().subscribe({
      next: (nama) => {
        this.produkTerlaris = nama;
      },
      error: (error) => {
        console.error('Gagal mengambil produk terlaris:', error);
      },
    });
  }
}
