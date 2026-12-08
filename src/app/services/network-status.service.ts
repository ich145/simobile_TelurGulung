
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ProductService } from './product.services';

@Injectable({
  providedIn: 'root'
})
export class NetworkStatusService {

  private onlineSubject = new BehaviorSubject<boolean>(
    navigator.onLine
  );

  online$ = this.onlineSubject.asObservable();

  constructor(
    private productService: ProductService
  ) {

    // Ketika internet tersedia kembali
    window.addEventListener('online', async () => {

      this.onlineSubject.next(true);

      console.log('Internet kembali online');

      try {
        await this.productService.syncPendingChanges();
        console.log('Sinkronisasi selesai');
      } catch (error) {
        console.error('Sinkronisasi gagal:', error);
      }

    });

    // Ketika internet terputus
    window.addEventListener('offline', () => {

      this.onlineSubject.next(false);

      console.log('Internet terputus');

    });
  }

  get isOnline(): boolean {
    return this.onlineSubject.value;
  }
}
