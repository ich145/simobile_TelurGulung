# SIMOBILE - Telur Gulung (Toko Makmur Jaya)

Aplikasi kasir mobile berbasis Ionic Angular yang dirancang untuk membantu pengelolaan transaksi, pencarian produk real-time, pencatatan stok, serta riwayat penjualan di Toko Makmur Jaya. Pada pengembangan tahap lanjut (UAS), aplikasi ini telah terhubung ke REST API, mendukung penyimpanan offline menggunakan IndexedDB dan Local Storage, dilengkapi fitur peta lokasi cabang, serta dapat di-install sebagai Progressive Web App (PWA).

## Anggota Kelompok

Nama Kelompok: Telur Gulung
Anggota:
1. Brandon Darmawan 160424001
2. Avista Vidia Pratama 160424085
3. Vicky Michael Ken Santoso 160424086
4. Yudhistira Satriawira Yudha 160424088

## Fitur yang Berhasil Diimplementasikan

Berikut adalah daftar Fitur yang Berhasil Diimplementasikan yang sudah disesuaikan dengan instruksi pengerjaan UTS dan UAS SIMOBILE:

### Fitur Dasar (UTS)

* **Struktur Navigasi Utama (Tab + Drawer Menu)**
  * Navigasi Tab dengan 4 halaman utama: Dashboard, Produk, Transaksi, dan Profile.
  * Side Menu / Drawer dari samping untuk menu tambahan agar layar tidak penuh (Pengaturan, Tentang Aplikasi, dan Logout).

* **Dashboard Ringkasan Penjualan**
  * Menggunakan Interpolation Binding dari data yang dihitung di service.
  * Menampilkan total produk, total transaksi hari ini, dan produk terlaris secara otomatis, serta tombol pintasan menuju halaman Laporan dan Lokasi Cabang.

* **Pencarian Produk Real-Time**
  * Memfilter daftar produk secara real-time langsung saat nama barang diketik tanpa perlu menekan tombol cari menggunakan Two-Way Data Binding (ngModel).

* **Detail Produk via Route Parameter**
  * Navigasi ke halaman detail berdasarkan ID produk pada URL.
  * Menampilkan detail sisa stok, harga beli, harga jual, dan estimasi keuntungan.

* **Property & Event Binding Optimization**
  * Gambar Default (Property Binding): Otomatis menampilkan placeholder gambar kosong jika produk belum memiliki foto.
  * Auto-Disable Button (Property Binding): Tombol "Tambah ke Keranjang" ter-disable otomatis saat stok habis (stok = 0) agar tidak terjadi salah jual.
  * Event Binding: Menangani aksi klik tombol tambah produk dan proses transaksi.

* **Form Tambah & Edit Produk (Reactive Form Validation)**
  * Menggunakan Reactive Form dengan validasi ketat (nama produk wajib diisi, harga berupa angka lebih dari 0, dan stok tidak boleh bernilai negatif).
  * Menampilkan pesan error yang informatif pada field yang salah tanpa menghapus isian data lainnya.

* **Arsitektur Service**
  * Logika bisnis dipisah penuh dari komponen UI melalui ProductService, CartService, dan TransactionService.

* **Custom Theme & Dark Mode Toggle**
  * Skema warna kustom bertema toko (Hijau - Kuning) dan fitur toggle Mode Gelap / Mode Terang pada menu pengaturan.

* **Animasi Interface**
  * Animasi kustom saat transisi halaman/tab, animasi swipe-to-delete (ion-item-sliding), dan feedback visual saat menambahkan barang ke keranjang.

* **Keranjang, Checkout & Riwayat Transaksi**
  * Halaman keranjang belanja yang menghitung total pembayaran secara otomatis dan tombol "Konfirmasi Transaksi" untuk memotong stok serta menyimpan penjualan ke riwayat.
  * Halaman riwayat transaksi yang dapat diklik untuk melihat detail transaksi lengkapnya.

### Fitur Lanjutan (UAS)

* **Integrasi REST API & Nested Data**
  * Pengambilan data produk dan riwayat transaksi langsung dari server melalui REST API.
  * Struktur data transaksi bersarang (nested) yang mencakup informasi pelanggan beserta daftar item produk yang dibeli.
  * Operasi tambah, ubah, dan hapus produk (CRUD) tersimpan langsung ke server melalui API.

* **Local Storage**
  * Menyimpan preferensi tema aplikasi (Mode Gelap / Terang) serta daftar item di dalam keranjang belanja secara lokal agar tidak hilang saat aplikasi dimuat ulang.

* **Akses Kamera Perangkat**
  * Fitur pengambilan foto produk langsung menggunakan kamera perangkat saat menambah atau mengubah data produk, dilengkapi penanganan pesan apabila izin akses kamera ditolak oleh pengguna.

* **Penyimpanan Offline (IndexedDB)**
  * Menyimpan salinan daftar produk ke dalam IndexedDB sehingga daftar produk tetap dapat dilihat meskipun koneksi internet terputus, dan otomatis melakukan sinkronisasi data saat internet kembali terhubung.

* **Progressive Web App (PWA)**
  * Aplikasi dapat di-install langsung ke perangkat HP maupun laptop, dilengkapi dengan ikon aplikasi, splash screen, serta halaman khusus offline saat aplikasi dibuka tanpa koneksi internet.

* **Peta Lokasi Cabang (Leaflet)**
  * Menampilkan peta interaktif menggunakan Leaflet dengan 2 titik marker lokasi cabang yang dapat diklik untuk melihat popup informasi nama cabang, alamat lengkap, dan jam operasional.

## Prasyarat (Prerequisites)

Sebelum menjalankan project SIMOBILE ini, pastikan perangkat lokal kamu sudah terinstal dependensi dan lingkungan pengembangan berikut:

* **Node.js:** Versi v18.x atau versi LTS terbaru.
* **npm:** Versi v9.x ke atas (otomatis terinstal bersama Node.js).
* **Ionic CLI:** Terinstal secara global (`npm install -g @ionic/cli`).
* **Angular CLI:** Terinstal secara global (`npm install -g @angular/cli`).
* **Code Editor:** Visual Studio Code (direkomendasikan) atau IDE favorit kamu.
* **Web Browser:** Google Chrome, Edge, atau Firefox versi terbaru untuk menjalankan development server (`ionic serve`).

## Cara Instalasi Aplikasi

1. **Clone Repository**
   Buka Terminal / Command Prompt / Git Bash, lalu jalankan perintah berikut:
   ```bash
   git clone https://github.com/ich145/simobile_TelurGulung.git
   ```
   Masuk ke direktori project:
   ```bash
   cd simobile_TelurGulung
   ```

2. **Install Dependency**
   Jalankan perintah penginstalan dependensi:
   ```bash
   npm install
   ```
   *(Catatan: Jika muncul kendala versi dependensi, jalankan `npm install --force`)*

## Menjalankan Backend (Mock API)

Aplikasi membutuhkan server API yang berjalan terlebih dahulu pada port `3000` (`http://localhost:3000`).

1. Jalankan perintah berikut pada terminal terpisah untuk mengaktifkan mock API:
   ```bash
   npx json-server --watch backend/db.json --port 3000
   ```
2. Daftar endpoint yang digunakan oleh aplikasi:
   * `GET /products` : Mengambil seluruh daftar produk
   * `POST /products` : Menambahkan produk baru
   * `PUT /products/:id` : Memperbarui data produk
   * `DELETE /products/:id` : Menghapus data produk
   * `GET /transactions` : Mengambil seluruh riwayat transaksi
   * `POST /transactions` : Menyimpan transaksi baru

Konfigurasi alamat API dapat dilihat pada file `src/app/services/product.services.ts` dan `src/app/services/transaction.services.ts`.

## Menjalankan Aplikasi

1. **Mode Pengembangan (Development Server)**
   Jalankan perintah berikut pada terminal:
   ```bash
   ionic serve
   ```
   Sistem akan membuka browser default dan mengakses alamat `http://localhost:8100`. Pada mode ini, fitur service worker (offline PWA) belum aktif.

2. **Mode Build & Uji PWA**
   Untuk menguji fitur PWA dan mode offline secara lokal, jalankan perintah build terlebih dahulu:
   ```bash
   ionic build --prod
   npx serve -s www -l 8080
   ```
   Buka `http://localhost:8080` di browser Chrome. Pastikan melalui DevTools (tab **Application**) bahwa menu **Manifest** tidak memiliki error dan **Service Workers** berstatus *activated*. Untuk menguji mode offline, buka seluruh halaman saat kondisi online, muat ulang halaman sekali, lalu matikan koneksi internet dan muat ulang kembali.

3. **Akses & Install Aplikasi PWA (Hosting)**
   Aplikasi juga telah di-hosting melalui HTTPS dan dapat diakses pada alamat:
   `https://pwa160424088.ubaya.fun`
   * **Laptop (Chrome / Edge):** Klik ikon install di sisi kanan address bar, lalu pilih Install.
   * **HP Android (Chrome):** Buka menu titik tiga di pojok kanan atas, lalu pilih Install app atau Tambahkan ke layar utama.

## Menjalankan Aplikasi (Panduan Halaman)

* **Halaman Dashboard**
  Pada halaman dashboard terdapat navigasi ke halaman dashboard, produk, transaksi, dan profil. Halaman ini berfungsi untuk melihat ringkasan penjualan pada hari ini serta menyediakan tombol pintasan menuju halaman Laporan dan Lokasi Cabang.

* **Halaman Daftar Produk**
  Halaman ini menampilkan daftar produk yang tersedia. User dapat mencari produk, menambah produk baru, menekan produk untuk melihat detailnya, atau langsung menambahkannya ke keranjang.

* **Halaman Detail Produk**
  User dapat melihat informasi detail produk, menambahkan produk ke keranjang, ataupun mengubah dan menghapus detail produk pada halaman ini.

* **Halaman Keranjang Belanja**
  Keranjang belanja berisikan daftar belanjaan yang akan dibeli oleh customer beserta perhitungan total harganya. Untuk melanjutkan pembelian, user tinggal menekan tombol konfirmasi transaksi.

* **Halaman Riwayat Transaksi**
  User dapat melihat daftar riwayat transaksi yang tersimpan di server pada halaman ini. Untuk melihat rinciannya, user dapat menekan salah satu transaksi yang diinginkan.

* **Halaman Detail Transaksi**
  Halaman ini berisi rincian transaksi yang dilakukan oleh customer, meliputi tanggal, jam, data pelanggan, daftar produk yang dibeli, serta total pembayaran.

* **Halaman Lokasi Cabang**
  Halaman ini menampilkan peta interaktif dengan 2 titik marker lokasi toko. User dapat menekan marker tersebut untuk melihat informasi nama cabang, alamat, dan jam operasional.

* **Halaman Offline**
  Halaman ini akan tampil otomatis sebagai pemberitahuan apabila aplikasi dibuka dalam kondisi tanpa koneksi internet dan halaman belum tersimpan di cache.

* **Halaman Profil Toko**
  Halaman ini berisikan informasi profil toko yang menampilkan nama toko dan nama pemilik toko.

* **Halaman Pengaturan**
  Halaman ini berisikan pengaturan untuk mengubah tampilan tema aplikasi menjadi dark mode atau light mode.

* **Halaman Tentang Aplikasi**
  Halaman ini berisikan informasi mengenai nama aplikasi, versi, dan deskripsi singkat aplikasi.