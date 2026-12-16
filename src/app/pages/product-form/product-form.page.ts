import {
  ChangeDetectorRef,
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { ProductService } from '../../services/product.services';
import { Product } from '../../models/product.model';
import { AnimationController } from '@ionic/angular';

import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.page.html',
  styleUrls: ['./product-form.page.scss'],
  standalone: false,
})
export class ProductFormPage implements OnInit, OnDestroy {
  productForm!: FormGroup;

  isOnline = navigator.onLine;
  isEditMode = false;
  productId: number | null = null;

  private onlineHandler = () => {
    this.isOnline = true;
    this.cdr.markForCheck();
  };

  private offlineHandler = () => {
    this.isOnline = false;
    this.cdr.markForCheck();
  };

  constructor(
    private formBuilder: FormBuilder,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private animationCtrl: AnimationController,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit() {
    // Membuat Reactive Form
    this.productForm = this.formBuilder.group({
      nama: ['', Validators.required],

      hargaBeli: [null, [Validators.required, Validators.min(1)]],

      hargaJual: [null, [Validators.required, Validators.min(1)]],

      stok: [null, [Validators.required, Validators.min(0)]],

      kategori: ['', Validators.required],

      urlGambar: [''],
    });

    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);

    // Mengecek apakah sedang Edit atau Tambah
    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');

      if (idParam) {
        this.isEditMode = true;
        this.productId = Number(idParam);

        this.loadProduct(this.productId);
      }
    });
  }

  ngOnDestroy() {
    window.removeEventListener('online', this.onlineHandler);
    window.removeEventListener('offline', this.offlineHandler);
  }

  // Mengambil data produk untuk mode Edit
  loadProduct(id: number) {
    console.log('Memuat produk ID:', id);
    console.log('Status internet:', navigator.onLine);

    this.productService.getProductById(id).subscribe({
      next: (product) => {
        console.log('Produk ditemukan:', product);

        this.productForm.patchValue({
          nama: product.nama,
          hargaBeli: product.hargaBeli,
          hargaJual: product.hargaJual,
          stok: product.stok,
          kategori: product.kategori,
          urlGambar: product.urlGambar,
        });
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Gagal mengambil produk:', error);
        alert('Produk tidak ditemukan di database lokal.');
      },
    });
  }

  // Mengecek apakah field sedang error
  isInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);

    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Simpan produk

  saveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }

    const formValue = this.productForm.value;

    if (this.isEditMode && this.productId !== null) {
      const updatedProduct: Product = {
        id: this.productId,
        nama: formValue.nama,
        hargaBeli: formValue.hargaBeli,
        hargaJual: formValue.hargaJual,
        stok: formValue.stok,
        kategori: formValue.kategori,
        urlGambar: formValue.urlGambar || '',
      };

      this.productService.updateProduct(updatedProduct).subscribe({
        next: () => {
          console.log('Produk berhasil diperbarui');

          if (!navigator.onLine) {
            alert('Produk disimpan secara offline dan menunggu sinkronisasi.');
          } else {
            alert('Produk berhasil diperbarui!');
          }

          this.cdr.markForCheck();
          this.router.navigate(['/product-list']);
        },
        error: (error) => {
          console.error('Gagal memperbarui produk:', error);
          alert('Gagal menyimpan perubahan produk.');
        },
      });
    } else {
      this.productService.getNextId().subscribe({
        next: (nextId) => {
          const newProduct: Product = {
            id: nextId,
            nama: formValue.nama,
            hargaBeli: formValue.hargaBeli,
            hargaJual: formValue.hargaJual,
            stok: formValue.stok,
            kategori: formValue.kategori,
            urlGambar: formValue.urlGambar || '',
          };

          this.productService.addProduct(newProduct).subscribe({
            next: (savedProduct) => {
              console.log('Produk berhasil ditambahkan');
              alert(
                savedProduct.id < 0
                  ? 'Produk disimpan offline dan menunggu sinkronisasi.'
                  : 'Produk berhasil ditambahkan!'
              );
              this.cdr.markForCheck();
              this.router.navigate(['/product-list']);
            },
            error: (error) => {
              console.error('Gagal menambahkan produk:', error);
              alert('Gagal menambahkan produk ke server. Periksa koneksi dan coba lagi.');
            },
          });
        },
        error: (error) => {
          console.error('Gagal mendapatkan ID produk:', error);
        },
      });
    }
  }

  // Membatalkan form
  cancel() {
    this.router.navigate(['/product-list']);
  }

  // Menghapus produk
  deleteProduct() {
    if (this.productId === null) {
      return;
    }

    const konfirmasi = confirm('Yakin ingin menghapus produk ini?');

    if (!konfirmasi) {
      return;
    }

    this.productService.deleteProduct(this.productId).subscribe({
      next: () => {
        console.log('Produk berhasil dihapus');
        alert('Produk berhasil dihapus!');
        this.cdr.markForCheck();
        this.router.navigate(['/product-list']);
      },
      error: (error) => {
        console.error('Gagal menghapus produk:', error);
        alert('Gagal menghapus produk. Silakan coba lagi.');
      },
    });
  }

  animateForm() {
    const formElement = document.querySelector(
      '#productFormAnimation',
    ) as HTMLElement;

    if (!formElement) {
      return;
    }

    const animation = this.animationCtrl
      .create()
      .addElement(formElement)
      .duration(700)
      .keyframes([
        {
          offset: 0,
          opacity: '0',
          transform: 'translateY(30px)',
        },
        {
          offset: 1,
          opacity: '1',
          transform: 'translateY(0)',
        },
      ]);

    animation.play();
  }

  async captureImage() {
    try {
      const image = await Camera.getPhoto({
        quality: 40,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera,
      });
      if (!image.dataUrl) {
        throw new Error('Kamera tidak mengembalikan data gambar.');
      }

      this.productForm.patchValue({ urlGambar: image.dataUrl });
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Gagal mengambil foto:', error);
      alert('Foto tidak berhasil diambil. Jika izin kamera ditolak, aktifkan izin kamera di pengaturan browser atau perangkat, atau isi URL gambar.');
    }
  }

  ionViewWillEnter() {
    if (this.productForm && !this.isEditMode) {
      this.productForm.reset();
    }
  }

  ionViewDidEnter() {
    setTimeout(() => {
      this.animateForm();
    }, 50);
  }
}
