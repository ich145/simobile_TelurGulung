
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Transaction, Pelanggan } from '../models/transaction.model';
import { CartItem } from '../models/cart-item.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private apiUrl = this.getApiUrl();

  constructor(private http: HttpClient) {}

  private getApiUrl(): string {
    const hostname = window.location.hostname;
    return `http://${hostname}:3000/transactions`;
  }

  // Mengambil semua transaksi
  getTransactions(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(this.apiUrl);
  }

  // Mengambil transaksi berdasarkan ID
  getTransactionById(id: number): Observable<Transaction> {
    return this.http.get<Transaction>(`${this.apiUrl}/${id}`);
  }

  // Menambahkan transaksi baru
  addTransaction(items: CartItem[], total: number, pelanggan: Pelanggan): Observable<Transaction> {
    const newTransaction = {
      tanggal: new Date(),
      pelanggan: pelanggan,
      items: items.map(item => ({
        product: item.product,
        quantity: item.quantity
      })),
      total: total
    };

    return this.http.post<Transaction>(this.apiUrl, newTransaction);
  }

  // Menghitung jumlah transaksi hari ini
  getTodayCount(): Observable<number> {
    return this.getTransactions().pipe(
      map(transactions => {
        const today = new Date().toDateString();

        return transactions.filter(transaction =>
          new Date(transaction.tanggal).toDateString() === today
        ).length;
      })
    );
  }

  // Menghitung total penjualan hari ini
  getTotalHariIni(): Observable<number> {
    return this.getTransactions().pipe(
      map(transactions => {
        const today = new Date().toDateString();

        return transactions
          .filter(transaction =>
            new Date(transaction.tanggal).toDateString() === today
          )
          .reduce((total, transaction) => total + transaction.total, 0);
      })
    );
  }

  // Menghitung produk terlaris
  getProdukTerlaris(): Observable<string> {
    return this.getTransactions().pipe(
      map(transactions => {
        const penjualan: { [nama: string]: number } = {};

        transactions.forEach(transaction => {
          transaction.items.forEach(item => {
            const nama = item.product.nama;

            penjualan[nama] = (penjualan[nama] || 0) + item.quantity;
          });
        });

        let terlaris = '-';
        let jumlahTerbanyak = 0;

        Object.keys(penjualan).forEach(nama => {
          if (penjualan[nama] > jumlahTerbanyak) {
            jumlahTerbanyak = penjualan[nama];
            terlaris = nama;
          }
        });

        return terlaris;
      })
    );
  }

  // Format tanggal
  formatTanggal(tanggal: string): string {
    const d = new Date(tanggal);

    const opsi: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };

    return d.toLocaleDateString('id-ID', opsi);
  }
}
