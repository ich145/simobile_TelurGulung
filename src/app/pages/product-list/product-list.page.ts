
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';
import { ProductService } from '../../services/product.services';
import { Product } from '../../models/product.model';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { NetworkStatusService } from '../../services/network-status.service';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.page.html',
  styleUrls: ['./product-list.page.scss'],
  standalone: false,
})
export class ProductListPage implements OnInit, OnDestroy {
  isOnline = navigator.onLine;

  allProducts: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm: string = '';

  private onlineHandler = () => {
    this.isOnline = true;
    this.cdr.markForCheck();
  };

  private offlineHandler = () => {
    this.isOnline = false;
    this.cdr.markForCheck();
  };

  // Status loading dan error
  isLoading: boolean = false;
  errorMessage: string = '';

  constructor(
    private productService: ProductService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private networkStatus: NetworkStatusService
  ) {}

  goToDetail(product: Product) {
    this.router.navigate(['/product-detail', product.id]);
  }

  goToAddProduct() {
    this.router.navigate(['/product-form']);
  }

  ngOnInit() {
    this.loadProducts();

    window.addEventListener(
      'online',
      this.onlineHandler
    );

    window.addEventListener(
      'offline',
      this.offlineHandler
    );
  }

  ngOnDestroy() {
    window.removeEventListener(
      'online',
      this.onlineHandler
    );

    window.removeEventListener(
      'offline',
      this.offlineHandler
    );
  }

  ionViewWillEnter() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading = true;
    this.errorMessage = '';

    this.productService.getProducts()
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (products) => {
          this.allProducts = products;
          this.filterProducts();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Gagal mengambil produk:', error);
          this.errorMessage = 'Gagal memuat produk. Periksa koneksi server dan coba lagi.';
          this.cdr.markForCheck();
        }
      });
  }

  filterProducts(event?: CustomEvent) {
    const value = event?.detail?.value ?? this.searchTerm;
    this.searchTerm = value;
    const term = this.normalizeText(value);

    if (!term) {
      this.filteredProducts = this.allProducts;
    } else {
      this.filteredProducts = this.allProducts.filter((product) =>
        this.normalizeText(product.nama).startsWith(term),
      );
    }
  }

  private normalizeText(value: string): string {
    return value.toLowerCase().trim().replace(/\s+/g, ' ');
  }
}
