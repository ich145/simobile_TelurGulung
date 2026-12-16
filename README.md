# SIMOBILE - Telur Gulung (Toko Makmur Jaya)

Aplikasi kasir mobile berbasis **Ionic Angular** untuk membantu Toko Makmur Jaya mengelola produk, transaksi, dan riwayat penjualan.
Pada UAS, aplikasi terhubung ke REST API, tetap bisa dipakai saat internet putus (offline), dan bisa dipasang seperti aplikasi di HP atau laptop (PWA).

## Anggota Kelompok

Nama Kelompok: **Telur Gulung**

| No | Nama | NRP |
|---|---|---|
| 1 | Brandon Darmawan | 160424001 |
| 2 | Avista Vidia Pratama | 160424085 |
| 3 | Vicky Michael Ken Santoso | 160424086 |
| 4 | Yudhistira Satriawira Yudha | 160424088 |

## Fitur

**UTS**
- Navigasi Tab (Dashboard, Produk, Transaksi, Profil) dan menu samping (Pengaturan, Tentang Aplikasi, Logout)
- Dashboard ringkasan: jumlah produk, transaksi hari ini, produk terlaris
- Pencarian produk real-time dan detail produk lewat route parameter
- Form tambah dan ubah produk (Reactive Form dengan validasi)
- Keranjang, checkout, riwayat dan detail transaksi
- Tema hijau-kuning, mode gelap, dan animasi

**UAS** *(centang hanya fitur yang benar-benar berjalan saat demo)*
- [x] Produk dan transaksi diambil dari REST API
- [x] Data transaksi bersarang (pelanggan dan daftar item produk)
- [x] Tambah, ubah, dan hapus produk tersimpan ke server lewat API
- [x] Local Storage: pilihan tema dan isi keranjang
- [x] Kamera untuk foto produk, dengan penanganan jika izin ditolak
- [x] IndexedDB: daftar produk tetap tampil saat offline dan disinkronkan saat internet kembali
- [x] PWA: bisa di-install, punya ikon, splash screen, dan halaman offline
- [x] Peta cabang (Leaflet) dengan 2 marker yang bisa diklik (nama, alamat, jam operasional)

## Prasyarat

- Node.js (versi LTS) dan npm
- Ionic CLI: `npm install -g @ionic/cli`
- Angular CLI: `npm install -g @angular/cli`
- Google Chrome atau Edge versi terbaru

## Instalasi

```bash
git clone [ISI: URL repository]
cd simobile_TelurGulung
npm install
```

Jika muncul error dependensi, jalankan `npm install --force`.

## Menjalankan Backend (Mock API)

Aplikasi membutuhkan API yang berjalan lebih dulu di `http://localhost:3000`.

```bash
# [ISI: perintah menjalankan backend, contoh jika memakai json-server]
npx json-server --watch db.json --port 3000
```

| Endpoint | Fungsi |
|---|---|
| `GET /products` | Daftar produk |
| `POST /products` | Tambah produk |
| `PUT /products/:id` | Ubah produk |
| `DELETE /products/:id` | Hapus produk |
| `GET /transactions` | Riwayat transaksi |
| `POST /transactions` | Simpan transaksi |

Alamat API ada di `src/app/services/product.services.ts` dan `src/app/services/transaction.services.ts`.
Kredensial: **[ISI: tidak ada / tulis jika ada]**

## Menjalankan Aplikasi

```bash
ionic serve
```

Buka `http://localhost:8100`. Pada mode ini service worker (fitur offline PWA) **tidak aktif**.

## Build dan Uji PWA

```bash
ionic build --prod
npx serve -s www -l 8080
```

Buka `http://localhost:8080` di Chrome. Cek di DevTools, tab **Application**: menu **Manifest** tidak boleh ada error, dan **Service Workers** berstatus *activated*.

Uji offline: buka semua halaman sekali saat online, muat ulang sekali, lalu matikan internet dan muat ulang. Aplikasi tetap terbuka dan daftar produk terakhir tetap tampil.

## Install Aplikasi (PWA)

Aplikasi di-hosting di server kampus dan diakses lewat HTTPS:

**https://pwa160424088.ubaya.fun**

- **Laptop (Chrome/Edge):** klik ikon install di address bar, lalu Install.
- **HP Android (Chrome):** menu titik tiga, lalu Install app atau Tambahkan ke layar utama. Buka aplikasi dari ikon di layar utama (splash screen tampil sebentar).

Cara upload: `ionic build --prod`, lalu unggah seluruh isi folder `www` lewat SFTP ke `/var/www/html/pwa/160424088`.

## Halaman Aplikasi

| Halaman | Fungsi |
|---|---|
| Dashboard | Ringkasan hari ini dan tombol ke Laporan dan Lokasi Cabang |
| Produk | Cari produk, tambah produk, buka detail, tambah ke keranjang |
| Keranjang | Hitung total dan konfirmasi transaksi |
| Transaksi | Riwayat transaksi dan detailnya |
| Lokasi Cabang | Peta dengan 2 marker, klik marker untuk melihat info cabang |
| Offline | Tampil saat aplikasi dibuka tanpa internet |
| Profil, Pengaturan, Tentang | Profil toko, mode gelap, informasi aplikasi |

## Catatan

- Data produk dan transaksi disimpan di server (API). Saat offline, daftar produk dibaca dari IndexedDB.
- Gambar peta membutuhkan internet. Saat offline, marker dan popup tetap tampil, tetapi latar peta kosong.
