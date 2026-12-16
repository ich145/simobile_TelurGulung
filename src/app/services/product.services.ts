
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  Observable,
  from,
  of,
  firstValueFrom,
  throwError
} from 'rxjs';
import {
  map,
  switchMap,
  catchError
} from 'rxjs/operators';

import { Product } from '../models/product.model';
import {
  OfflineStorageService,
  SyncQueueItem
} from './offline-storage.service';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  //private apiUrl = this.getApiUrl();
  private apiUrl = 'https://ubaya.fun/hybrid/160424088';

  constructor(
    private http: HttpClient,
    private offlineDB: OfflineStorageService
  ) { }

  /*
  private getApiUrl(): string {
    const hostname = window.location.hostname;
    return `http://${hostname}:3000/products`;
  }
  */

  // Mengambil produk dari API atau IndexedDB
  /*
  getProducts(): Observable<Product[]> {

    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts());
    }

    return this.http.get<Product[]>(this.apiUrl).pipe(
      switchMap(products =>
        from(
          this.offlineDB.saveProducts(products).catch(() => undefined)
        ).pipe(
          map(() => products)
        )
      ),
      catchError(() =>
        from(this.offlineDB.getProducts()).pipe(
          map(products => {
            if (products.length === 0) {
              throw new Error('Tidak ada produk tersimpan di cache');
            }
            return products;
          })
        )
      )
    );
  }
  */

  getProducts(): Observable<Product[]> {

    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts()).pipe(
        map(products => products.map(product => this.normalizeProduct(product)))
      );
    }

    return this.http.get<unknown[]>(
      `${this.apiUrl}/simobile_products.php`
    ).pipe(
      map(products => products.map(product => this.normalizeProduct(product))),
      switchMap(products =>
        from(
          this.offlineDB.saveProducts(products).catch(() => undefined)
        ).pipe(
          map(() => products)
        )
      ),
      catchError(() =>
        from(this.offlineDB.getProducts()).pipe(
          map(products => products.map(product => this.normalizeProduct(product))),
          map(products => {
            if (products.length === 0) {
              throw new Error('Tidak ada produk tersimpan di cache');
            }
            return products;
          })
        )
      )
    );
  }

  // Mengambil satu produk
  /*
  getProductById(id: number): Observable<Product> {
    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts()).pipe(
        map(products => {
          const product = products.find(p => p.id === id);
          if (!product) {
            throw new Error('Produk tidak ditemukan di cache');
          }
          return product;
        })
      );
    }

    return this.http.get<Product>(`${this.apiUrl}/${id}`).pipe(
      switchMap(product =>
        from(
          this.offlineDB.saveProduct(product).catch(() => undefined)
        ).pipe(
          map(() => product)
        )
      ),
      catchError(() =>
        from(this.offlineDB.getProducts()).pipe(
          map(products => {
            const product = products.find(p => p.id === id);
            if (!product) {
              throw new Error('Produk tidak ditemukan di cache');
            }
            return product;
          })
        )
      )
    );
  }
  */

  getProductById(id: number): Observable<Product> {

    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts()).pipe(
        map(products => {
          const product = products
            .map(item => this.normalizeProduct(item))
            .find(p => p.id === id);

          if (!product) {
            throw new Error('Produk tidak ditemukan di cache');
          }

          return product;
        })
      );
    }

    return this.getProducts().pipe(
      map(products => {
        const product = products
          .map(item => this.normalizeProduct(item))
          .find(p => p.id === id);

        if (!product) {
          throw new Error('Produk tidak ditemukan');
        }

        return product;
      })
    );
  }

  // Menambahkan produk
  /*
  addProduct(product: Product): Observable<Product> {

    if (!navigator.onLine) {
      const offlineProduct = {
        ...product,
        id: -Date.now()
      };

      return from(
        this.offlineDB.saveProduct(offlineProduct)
      ).pipe(
        switchMap(() =>
          this.offlineDB.addToQueue({
            action: 'add',
            product: offlineProduct
          })
        ),
        map(() => offlineProduct)
      );
    }

    return this.http.post<Product>(this.apiUrl, product).pipe(
      switchMap(saved =>
        from(this.offlineDB.getProducts()).pipe(
          switchMap(products =>
            from(this.offlineDB.saveProducts([
              ...products.filter(p => p.id !== saved.id),
              saved
            ]))
          ),
          map(() => saved)
        )
      )
    );
  }
  */

  addProduct(product: Product): Observable<Product> {

    if (!navigator.onLine) {
      const offlineProduct = {
        ...product,
        id: -Date.now()
      };

      return from(
        this.offlineDB.saveProduct(offlineProduct)
      ).pipe(
        switchMap(() =>
          this.offlineDB.addToQueue({
            action: 'add',
            product: offlineProduct
          })
        ),
        map(() => offlineProduct)
      );
    }

    return this.http.post<Product>(
      `${this.apiUrl}/new_product.php`,
      product
    ).pipe(
      map(saved => this.normalizeProduct(saved)),
      switchMap(saved =>
        from(this.offlineDB.getProducts()).pipe(
          switchMap(products =>
            from(this.offlineDB.saveProducts([
              ...products.filter(p => p.id !== saved.id),
              saved
            ]))
          ),
          map(() => saved)
        )
      ),
      catchError(error => {
        if (error.status !== 0) {
          return throwError(() => error);
        }

        console.warn('Server tidak tersedia, menyimpan produk offline:', error);
        const offlineProduct = {
          ...product,
          id: -Date.now()
        };

        return from(this.offlineDB.saveProduct(offlineProduct)).pipe(
          switchMap(() =>
            this.offlineDB.addToQueue({
              action: 'add',
              product: offlineProduct
            })
          ),
          map(() => offlineProduct)
        );
      })
    );
  }

  // Mengubah produk
  /*
  updateProduct(product: Product): Observable<Product> {

    const saveOffline = () =>
      from(this.offlineDB.saveProduct(product)).pipe(
        switchMap(() =>
          this.offlineDB.addToQueue({
            action: 'update',
            product
          })
        ),
        map(() => product)
      );

    if (!navigator.onLine) {
      return saveOffline();
    }

    return this.http.put<Product>(
      `${this.apiUrl}/${product.id}`,
      product
    ).pipe(
      switchMap(saved =>
        from(this.offlineDB.saveProduct(saved)).pipe(
          map(() => saved)
        )
      ),
      catchError(error => {
        console.warn('Server tidak tersedia, menyimpan offline:', error);
        return saveOffline();
      })
    );
  }
  */

  updateProduct(product: Product): Observable<Product> {

    const saveOffline = () =>
      from(this.offlineDB.saveProduct(product)).pipe(
        switchMap(() =>
          this.offlineDB.addToQueue({
            action: 'update',
            product
          })
        ),
        map(() => product)
      );

    if (!navigator.onLine) {
      return saveOffline();
    }

    return this.http.put<Product>(
      `${this.apiUrl}/update_product.php?id=${product.id}`,
      product
    ).pipe(
      map(saved => this.normalizeProduct(saved)),
      switchMap(saved =>
        from(this.offlineDB.saveProduct(saved)).pipe(
          map(() => saved)
        )
      ),
      catchError(error => {
        console.warn('Server tidak tersedia, menyimpan offline:', error);
        return saveOffline();
      })
    );
  }

  // Menghapus produk
  /*
  deleteProduct(id: number): Observable<void> {

    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts()).pipe(
        switchMap(products => {
          const product = products.find(p => p.id === id);

          if (!product) {
            throw new Error('Produk tidak ditemukan');
          }

          return from(this.offlineDB.deleteProduct(id)).pipe(
            switchMap(() =>
              this.offlineDB.addToQueue({
                action: 'delete',
                product
              })
            )
          );
        }),
        map(() => undefined)
      );
    }

    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    ).pipe(
      switchMap(() =>
        from(this.offlineDB.deleteProduct(id))
      )
    );
  }
  */

  deleteProduct(id: number): Observable<void> {

    if (!navigator.onLine) {
      return from(this.offlineDB.getProducts()).pipe(
        switchMap(products => {
          const product = products.find(p => p.id === id);

          if (!product) {
            throw new Error('Produk tidak ditemukan');
          }

          return from(this.offlineDB.deleteProduct(id)).pipe(
            switchMap(() =>
              this.offlineDB.addToQueue({
                action: 'delete',
                product
              })
            )
          );
        }),
        map(() => undefined)
      );
    }

    return this.http.delete<void>(
      `${this.apiUrl}/delete_product.php?id=${id}`
    ).pipe(
      switchMap(() =>
        from(this.offlineDB.deleteProduct(id))
      ),
      catchError(error => {
        console.warn('Server tidak tersedia, menghapus produk dari antrean offline:', error);
        return from(this.offlineDB.getProducts()).pipe(
          switchMap(products => {
            const product = products.find(p => p.id === id);
            if (!product) {
              throw new Error('Produk tidak ditemukan');
            }

            return from(this.offlineDB.deleteProduct(id)).pipe(
              switchMap(() =>
                this.offlineDB.addToQueue({
                  action: 'delete',
                  product
                })
              )
            );
          }),
          map(() => undefined)
        );
      })
    );
  }

  // Sinkronisasi antrean saat online
  /*
  async syncPendingChanges(): Promise<void> {

    if (!navigator.onLine) return;

    const queue = await this.offlineDB.getQueue();

    for (const item of queue) {

      if (item.id === undefined) continue;

      try {
        if (item.action === 'add') {
          const { id, ...newProduct } = item.product;

          const saved = await firstValueFrom(
            this.http.post<Product>(this.apiUrl, newProduct)
          );

          await this.offlineDB.deleteProduct(id);
          await this.offlineDB.saveProduct(saved);
        }

        else if (item.action === 'update') {
          const saved = await firstValueFrom(
            this.http.put<Product>(
              `${this.apiUrl}/${item.product.id}`,
              item.product
            )
          );

          await this.offlineDB.saveProduct(saved);
        }

        else if (item.action === 'delete') {
          await firstValueFrom(
            this.http.delete(
              `${this.apiUrl}/${item.product.id}`
            )
          );
        }

        await this.offlineDB.removeFromQueue(item.id);

      } catch (error) {
        console.error('Sinkronisasi gagal:', error);
        break;
      }
    }

    // Perbarui cache dari server setelah antrean diproses
    if (navigator.onLine) {
      try {
        const products = await firstValueFrom(
          this.http.get<Product[]>(this.apiUrl)
        );

        await this.offlineDB.saveProducts(products);

      } catch (error) {
        console.error('Gagal memperbarui cache:', error);
      }
    }
  }
  */

  async syncPendingChanges(): Promise<void> {

    if (!navigator.onLine) return;

    const queue = await this.offlineDB.getQueue();

    // Menyimpan hubungan ID sementara dengan ID server
    const idMapping: { [key: number]: number } = {};

    for (const item of queue) {

      if (item.id === undefined) continue;

      try {
        if (item.action === 'add') {

          const { id, ...newProduct } = item.product;

          const saved = await firstValueFrom(
            this.http.post<Product>(
              `${this.apiUrl}/new_product.php`,
              newProduct
            )
          );
          const normalizedSaved = this.normalizeProduct(saved);

          // Mengganti ID sementara dengan ID asli server
          idMapping[id] = normalizedSaved.id;

          await this.offlineDB.deleteProduct(id);
          await this.offlineDB.saveProduct(normalizedSaved);
        }

        else if (item.action === 'update') {

          let productId = item.product.id;

          // Memeriksa apakah produk memiliki ID sementara
          if (idMapping[productId] !== undefined) {
            productId = idMapping[productId];
          }

          const updatedProduct = {
            ...item.product,
            id: productId
          };

          const saved = await firstValueFrom(
            this.http.put<Product>(
              `${this.apiUrl}/update_product.php?id=${productId}`,
              updatedProduct
            )
          );

          await this.offlineDB.saveProduct(this.normalizeProduct(saved));
        }

        else if (item.action === 'delete') {

          let productId = item.product.id;

          // Memeriksa apakah produk memiliki ID sementara
          if (idMapping[productId] !== undefined) {
            productId = idMapping[productId];
          }

          if (productId > 0) {
            await firstValueFrom(
              this.http.delete(
                `${this.apiUrl}/delete_product.php?id=${productId}`
              )
            );
          }
        }

        await this.offlineDB.removeFromQueue(item.id);

      } catch (error) {
        console.error('Sinkronisasi gagal:', error);
        break;
      }
    }

    // Perbarui cache dari server setelah antrean diproses
    if (navigator.onLine) {
      try {
        const products = await firstValueFrom(
          this.http.get<Product[]>(
            `${this.apiUrl}/simobile_products.php`
          )
        );

        await this.offlineDB.saveProducts(
          products.map(product => this.normalizeProduct(product))
        );

      } catch (error) {
        console.error('Gagal memperbarui cache:', error);
      }
    }
  }

  // Mengurangi stok
  kurangiStok(
    productId: number,
    jumlah: number
  ): Observable<Product> {

    return this.getProductById(productId).pipe(
      switchMap(product => {
        const updated = {
          ...product,
          stok: Math.max(0, product.stok - jumlah)
        };

        return this.updateProduct(updated);
      })
    );
  }

  // Mengurangi stok langsung di server (khusus checkout)
  /*
  kurangiStokOnline(
    productId: number,
    jumlah: number
  ): Observable<Product> {
    return this.http.get<Product>(
      `${this.apiUrl}/${productId}`
    ).pipe(
      switchMap(product => {
        if (product.stok < jumlah) {
          throw new Error(`Stok ${product.nama} tidak mencukupi.`);
        }

        const updated = {
          ...product,
          stok: product.stok - jumlah
        };

        return this.http.put<Product>(
          `${this.apiUrl}/${productId}`,
          updated
        );
      })
    );
  }
  */

  kurangiStokOnline(
    productId: number,
    jumlah: number
  ): Observable<Product> {

    return this.getProductById(productId).pipe(
      switchMap(product => {
        if (product.stok < jumlah) {
          throw new Error(`Stok ${product.nama} tidak mencukupi.`);
        }

        const updated = {
          ...product,
          stok: product.stok - jumlah
        };

        return this.http.put<Product>(
          `${this.apiUrl}/update_product.php?id=${productId}`,
          updated
        ).pipe(
          map(saved => this.normalizeProduct(saved)),
          switchMap(saved =>
            from(this.offlineDB.saveProduct(saved)).pipe(
              map(() => saved)
            )
          )
        );
      })
    );
  }

  // Mengembalikan stok langsung ke server (khusus rollback checkout)
  /*
  tambahStokOnline(
    productId: number,
    jumlah: number
  ): Observable<Product> {
    return this.http.get<Product>(
      `${this.apiUrl}/${productId}`
    ).pipe(
      switchMap(product => {
        const updated = {
          ...product,
          stok: product.stok + jumlah
        };

        return this.http.put<Product>(
          `${this.apiUrl}/${productId}`,
          updated
        );
      })
    );
  }
  */

  tambahStokOnline(
    productId: number,
    jumlah: number
  ): Observable<Product> {

    return this.getProductById(productId).pipe(
      switchMap(product => {
        const updated = {
          ...product,
          stok: product.stok + jumlah
        };

        return this.http.put<Product>(
          `${this.apiUrl}/update_product.php?id=${productId}`,
          updated
        ).pipe(
          map(saved => this.normalizeProduct(saved)),
          switchMap(saved =>
            from(this.offlineDB.saveProduct(saved)).pipe(
              map(() => saved)
            )
          )
        );
      })
    );
  }

  // Menambah stok
  tambahStok(
    productId: number,
    jumlah: number
  ): Observable<Product> {

    return this.getProductById(productId).pipe(
      switchMap(product => {
        const updated = {
          ...product,
          stok: product.stok + jumlah
        };

        return this.updateProduct(updated);
      })
    );
  }

  private normalizeProduct(product: unknown): Product {
    const value = (product ?? {}) as any;

    return {
      id: Number(value.id),
      nama: String(value.nama ?? ''),
      kategori: String(value.kategori ?? ''),
      hargaBeli: Number(value.hargaBeli ?? value.harga_beli ?? 0),
      hargaJual: Number(value.hargaJual ?? value.harga_jual ?? 0),
      stok: Number(value.stok ?? 0),
      urlGambar: String(value.urlGambar ?? value.url_gambar ?? '')
    };
  }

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
