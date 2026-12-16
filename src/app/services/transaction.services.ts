
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, from, map, switchMap } from 'rxjs';
import { Transaction, Pelanggan } from '../models/transaction.model';
import { CartItem } from '../models/cart-item.model';
import { OfflineStorageService } from './offline-storage.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private apiUrl = 'https://ubaya.fun/hybrid/160424088';

  constructor(
    private http: HttpClient,
    private offlineDB: OfflineStorageService
  ) {}

  // Mengambil semua transaksi
  getTransactions(): Observable<Transaction[]> {
    return this.http.get<unknown[]>(
      `${this.apiUrl}/simobile_transactions.php`
    ).pipe(
      map(rows => rows.map(row => this.normalizeTransaction(row))),
      switchMap(transactions =>
        from(this.offlineDB.saveTransactions(transactions)).pipe(
          map(() => transactions)
        )
      ),
      catchError(error => {
        console.warn('Gagal memuat transaksi dari server:', error);
        return from(this.offlineDB.getTransactions());
      })
    );
  }

  // Mengambil transaksi berdasarkan ID
  getTransactionById(id: number): Observable<Transaction> {
    return this.http.get<unknown>(
      `${this.apiUrl}/simobile_transaction_detail.php?id=${id}`
    ).pipe(
      map(row => this.normalizeTransaction(row)),
      catchError(error => {
        console.warn('Gagal memuat detail transaksi dari server:', error);
        return from(this.offlineDB.getTransactions()).pipe(
          map(transactions => {
            const transaction = transactions.find(item => item.id === id);
            if (!transaction) {
              throw new Error('Detail transaksi tidak tersedia di cache');
            }
            return transaction;
          })
        );
      })
    );
  }

  // Menambahkan transaksi baru
  addTransaction(items: CartItem[], total: number, pelanggan: Pelanggan): Observable<Transaction> {
    const newTransaction = {
      tanggal: new Date().toISOString(),
      pelangganNama: pelanggan.nama,
      pelangganNoHp: pelanggan.noHp,
      total,
      items: items.map(item => ({
        product_id: item.product.id,
        nama_produk: item.product.nama,
        kategori: item.product.kategori,
        hargaBeli: item.product.hargaBeli,
        hargaJual: item.product.hargaJual,
        stok: item.product.stok,
        urlGambar: item.product.urlGambar,
        quantity: item.quantity
      }))
    };

    return this.http.post<unknown>(
      `${this.apiUrl}/new_transaction.php`,
      newTransaction
    ).pipe(
      map(row => this.normalizeTransaction(row)),
      switchMap(transaction =>
        from(this.offlineDB.getTransactions()).pipe(
          switchMap(transactions =>
            from(this.offlineDB.saveTransactions([
              transaction,
              ...transactions.filter(item => item.id !== transaction.id)
            ]))
          ),
          map(() => transaction)
        )
      )
    );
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

  private normalizeTransaction(row: unknown): Transaction {
    const value = (row ?? {}) as any;
    const pelangganNama = value.pelangganNama ?? value.pelanggan?.nama ?? '';
    const pelangganNoHp = value.pelangganNoHp ?? value.pelanggan?.noHp ?? '';
    const details = value.items ?? value.details ?? value.detail ?? [];

    return {
      id: Number(value.id),
      tanggal: String(value.tanggal ?? new Date().toISOString()),
      pelanggan: {
        nama: pelangganNama,
        noHp: pelangganNoHp
      },
      items: (Array.isArray(details) ? details : []).map((detail: any) => {
        const source = detail.product ?? detail;
        return {
          product: {
            id: Number(source.id ?? source.product_id ?? 0),
            nama: String(source.nama ?? source.nama_produk ?? ''),
            kategori: String(source.kategori ?? ''),
            hargaBeli: Number(source.hargaBeli ?? source.harga_beli ?? 0),
            hargaJual: Number(source.hargaJual ?? source.harga_jual ?? 0),
            stok: Number(source.stok ?? 0),
            urlGambar: String(source.urlGambar ?? source.url_gambar ?? '')
          },
          quantity: Number(detail.quantity ?? 0)
        };
      }),
      total: Number(value.total ?? 0)
    };
  }
}
