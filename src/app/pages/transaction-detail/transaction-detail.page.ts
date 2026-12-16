import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TransactionService } from '../../services/transaction.services';
import { Transaction } from '../../models/transaction.model';

@Component({
  selector: 'app-transaction-detail',
  templateUrl: './transaction-detail.page.html',
  styleUrls: ['./transaction-detail.page.scss'],
  standalone: false,
})
export class TransactionDetailPage implements OnInit {
  transaction?: Transaction;

  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private route: ActivatedRoute,
    private transactionService: TransactionService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    this.loadDetail();
  }

  ionViewDidEnter() {
    this.loadDetail();
  }

  loadDetail() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : 0;

    this.isLoading = true;
    this.errorMessage = '';

    this.transactionService.getTransactionById(id).subscribe({
      next: (transaction) => {
        this.transaction = transaction;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil detail transaksi:', error);
        this.transaction = undefined;
        this.isLoading = false;
        this.errorMessage = 'Gagal memuat detail transaksi. Periksa koneksi server dan coba lagi.';
        this.cdr.markForCheck();
      },
    });
  }

  formatTanggal(tanggal?: string): string {
    if (!tanggal) {
      return '-';
    }
    return this.transactionService.formatTanggal(tanggal);
  }
}
