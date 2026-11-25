import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.services';
import { Transaction } from '../../models/transaction.model';

@Component({
  selector: 'app-transaction-history',
  templateUrl: './transaction-history.page.html',
  styleUrls: ['./transaction-history.page.scss'],
  standalone: false,
})
export class TransactionHistoryPage implements OnInit {
  transactions: Transaction[] = [];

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
    this.transactionService.getTransactions().subscribe({
      next: (transactions) => {
        this.transactions = transactions;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil riwayat transaksi:', error);
      },
    });
  }

  formatTanggal(tanggal: Date): string {
    return this.transactionService.formatTanggal(tanggal);
  }
}
