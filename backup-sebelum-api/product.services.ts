
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:3000/products';

  constructor(private http: HttpClient) {}

  // Mengambil semua produk
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl);
  }

  // Mengambil produk berdasarkan ID
  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  // Menambahkan produk baru
  addProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  // Mengubah produk
  updateProduct(product: Product): Observable<Product> {
    return this.http.put<Product>(
      `${this.apiUrl}/${product.id}`,
      product
    );
  }

  // Menghapus produk
  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // Mengurangi stok produk
  kurangiStok(productId: number, jumlah: number): Observable<Product> {
    return this.getProductById(productId).pipe(
      // Ambil data produk terbaru sebelum mengurangi stok
      // Pengubahan stok dilakukan melalui PATCH ke server
      // Implementasi lengkap akan kita lanjutkan setelah integrasi CRUD.
    ) as Observable<Product>;
  }
}
