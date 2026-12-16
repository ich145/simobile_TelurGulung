
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.services';
import { Transaction } from '../../models/transaction.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-transaction-history',
  templateUrl: './transaction-history.page.html',
  styleUrls: ['./transaction-history.page.scss'],
  standalone: false,
})
export class TransactionHistoryPage implements OnInit {
  transactions: Transaction[] = [];

  // Status loading dan error
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.refreshTransactions();
  }

  ionViewWillEnter() {
    this.refreshTransactions();
  }

  refreshTransactions() {
    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.getTransactions()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (transactions) => {
          this.transactions = transactions;
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Gagal mengambil riwayat transaksi:', error);
          this.errorMessage = 'Gagal memuat riwayat transaksi. Periksa koneksi server dan coba lagi.';
          this.cdr.markForCheck();
        },
      });
  }

  formatTanggal(tanggal: string): string {
    return this.transactionService.formatTanggal(tanggal);
  }
}
