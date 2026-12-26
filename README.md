# Multi Akun Pro

Aplikasi web statis (satu halaman) untuk mengelola beberapa akun Muse dan kredit
gambar, dibuat mengikuti desain tangkapan layar referensi: tema ungu gelap +
emas, kartu saldo kredit, daftar akun, dan navigasi bawah Beranda / Riwayat /
Kredit / Profil.

## Cara membuka

Tidak perlu instalasi dan tidak perlu server. Cukup buka berkas `index.html`
di browser (klik dua kali, atau seret ke jendela browser):

```
multi-akun-pro/
  index.html   → halaman utama
  style.css    → tampilan (tema ungu gelap + emas)
  app.js       → logika aplikasi
  README.md    → berkas ini
```

## Fitur

- **Beranda**
  - Kartu "Sisa Kredit" dengan tombol Top Up dan ubah saldo manual.
  - "Cukup untuk ± N gambar" dihitung otomatis: 1 gambar = 20 kredit.
  - Daftar akun Muse: tambah, ubah (nama, email, status Aktif/Tidak Aktif),
    dan hapus akun lewat menu ⋮.
  - Setiap akun menyimpan prompt (judul + isi). Prompt bisa disalin sekali
    ketuk, atau dipakai langsung (menyalin prompt dan memotong 20 kredit).
  - Tombol "Buat gambar" memotong 20 kredit dari saldo dan menambah
    "Terpakai" pada akun tersebut.
- **Riwayat** — daftar pemakaian dan top up kredit (tanggal, akun,
  keterangan, jumlah kredit), beserta ringkasan total terpakai dan total top up.
- **Kredit** — paket top up 500 / 1.250 / 2.500 kredit, plus kolom isi kredit
  manual. Setiap top up menambah saldo dan tercatat di Riwayat.
- **Profil** — info aplikasi dan ringkasan akun, serta Zona Berbahaya
  "Hapus Semua Data" (dengan konfirmasi ganda) untuk mengembalikan aplikasi
  ke data contoh awal.

## Data

- Semua data tersimpan di `localStorage` browser (kunci `multiAkunPro.v1`).
  Tidak ada backend, tidak ada panggilan server, dan tidak ada data yang
  dikirim ke mana pun.
- Saat pertama dibuka, aplikasi memakai data contoh yang sama seperti pada
  desain referensi: saldo 1.250 kredit, Muse 1 (terpakai 320 kredit,
  12 Mei 2025), Muse 2 (180 kredit, 10 Mei 2025), dan Muse 3
  (75 kredit, 08 Mei 2025, Tidak Aktif).

## Catatan penting

- Tombol **"Buka Muse"** hanya membuka https://muse.ai di tab baru.
  Aplikasi ini **tidak** menyimpan kata sandi atau token, **tidak** melakukan
  login otomatis, dan **tidak** mengakses sesi akun Muse mana pun.
- Ini adalah aplikasi pengelola akun dan prompt, bukan aplikasi login
  multi-akun.

## Buka banyak Muse (launcher Windows)

Aplikasi web di atas **tidak bisa** login ke Muse. Supaya Bos bisa membuka
banyak akun Muse sekaligus, pakai launcher di folder `launcher-windows/`:

- `launcher-windows/buka-muse.bat` — pilih nomor 1/2/3, muse.ai terbuka
  di profil Chrome yang berbeda, tiap profil sudah login dengan akun
  Musenya sendiri.
- `launcher-windows/README.md` — panduan lengkap: cara membuat profil
  Chrome per akun, login sekali di tiap profil, dan cara mengubah
  pemetaan profil kalau urutannya berbeda.

Cara kerjanya aman: login tetap dipegang Chrome, tidak ada kata sandi
yang disimpan aplikasi ini. Launcher ini khusus laptop Windows; di HP
tetap satu browser satu akun (Chrome = Muse pertama, Samsung Internet
= Ren).
