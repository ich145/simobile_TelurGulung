
import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';

export interface SyncQueueItem {
  id?: number;
  action: 'add' | 'update' | 'delete';
  product: Product;
}

@Injectable({
  providedIn: 'root'
})
export class OfflineStorageService {

  private dbName = 'SIMOBILE_DB';
  private dbVersion = 1;

  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(
        this.dbName,
        this.dbVersion
      );

      request.onupgradeneeded = () => {
        const db = request.result;

        if (!db.objectStoreNames.contains('products')) {
          db.createObjectStore('products', {
            keyPath: 'id'
          });
        }

        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', {
            keyPath: 'id',
            autoIncrement: true
          });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async getProducts(): Promise<Product[]> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('products', 'readonly');
      const request = tx.objectStore('products').getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async saveProducts(products: Product[]): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('products', 'readwrite');
      const store = tx.objectStore('products');

      store.clear();

      products.forEach(product => {
        store.put(product);
      });

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async saveProduct(product: Product): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('products', 'readwrite');
      tx.objectStore('products').put(product);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async deleteProduct(id: number): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('products', 'readwrite');
      tx.objectStore('products').delete(id);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async addToQueue(item: SyncQueueItem): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readwrite');
      tx.objectStore('syncQueue').add(item);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async getQueue(): Promise<SyncQueueItem[]> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readonly');
      const request = tx.objectStore('syncQueue').getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async removeFromQueue(id: number): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('syncQueue', 'readwrite');
      tx.objectStore('syncQueue').delete(id);

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
