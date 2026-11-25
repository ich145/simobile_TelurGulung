
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, map } from 'rxjs';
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
      switchMap(product => {
        const updatedProduct = {
          ...product,
          stok: Math.max(0, product.stok - jumlah)
        };
        return this.updateProduct(updatedProduct);
      })
    );
  }

  // Menambah stok produk
  tambahStok(productId: number, jumlah: number): Observable<Product> {
    return this.getProductById(productId).pipe(
      switchMap(product => {
        const updatedProduct = {
          ...product,
          stok: product.stok + jumlah
        };

        return this.updateProduct(updatedProduct);
      })
    );
  }

  // Mengambil ID produk berikutnya
  getNextId(): Observable<number> {
    return this.getProducts().pipe(
      map(products => {
        const maxId = products.reduce(
          (max, product) => Math.max(max, product.id),
          0
        );

        return maxId + 1;
      })
    );
  }
}
