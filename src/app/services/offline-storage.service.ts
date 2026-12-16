
import { Injectable } from '@angular/core';
import { Product } from '../models/product.model';
import { Transaction } from '../models/transaction.model';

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
  private dbVersion = 2;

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

        if (!db.objectStoreNames.contains('transactions')) {
          db.createObjectStore('transactions', {
            keyPath: 'id'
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
      const store = tx.objectStore('syncQueue');
      const request = store.getAll();

      request.onsuccess = () => {
        const queue = request.result as SyncQueueItem[];
        const productId = item.product.id;
        const related = queue.filter(queued => queued.product.id === productId);

        const removeRelated = () => {
          related.forEach(queued => {
            if (queued.id !== undefined) {
              store.delete(queued.id);
            }
          });
        };

        if (item.action === 'delete' && productId < 0) {
          removeRelated();
        } else if (item.action === 'update') {
          const pendingAdd = related.find(queued => queued.action === 'add');
          if (pendingAdd) {
            removeRelated();
            store.add({
              action: 'add',
              product: item.product
            });
          } else {
            removeRelated();
            store.add(item);
          }
        } else if (item.action === 'delete') {
          removeRelated();
          store.add(item);
        } else {
          store.add(item);
        }
      };

      request.onerror = () => reject(request.error);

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

  async getTransactions(): Promise<Transaction[]> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('transactions', 'readonly');
      const request = tx.objectStore('transactions').getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async saveTransactions(transactions: Transaction[]): Promise<void> {
    const db = await this.openDB();

    return new Promise((resolve, reject) => {
      const tx = db.transaction('transactions', 'readwrite');
      const store = tx.objectStore('transactions');

      store.clear();
      transactions.forEach(transaction => store.put(transaction));

      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
