# Launcher Muse (Windows) — Multi Akun Pro

File `buka-muse.bat` membuka **muse.ai di profil Chrome yang berbeda**,
supaya tiap akun Muse tetap login di jendelanya sendiri-sendiri.
Ini cara yang aman dan resmi: login tetap dipegang Chrome, bukan oleh
aplikasi ini. Aplikasi web Multi Akun Pro tidak bisa login ke Muse —
yang bisa membuka banyak Muse adalah Chrome dengan profil terpisah.

## Cara pakai (sekali saja, di laptop)

1. **Unduh file ini** dari repo (tombol hijau `Code` → `Download ZIP`,
   lalu ekstrak), atau simpan `buka-muse.bat` ke folder mana saja di laptop.
2. **Buat profil Chrome untuk tiap akun Muse:**
   - Buka Chrome → klik ikon profil di kanan atas → **Tambah profil**
     (atau `Tambahkan` / `Add`).
   - Beri nama, misal `Muse 1`, `Muse 2`, `Muse 3`.
   - Profil pertama di Chrome bernama `Default`, profil baru berikutnya
     bernama `Profile 1`, `Profile 2`, dan seterusnya.
3. **Login Muse sekali di tiap profil:**
   - Pindah ke profil itu (klik ikon profil → pilih profilnya),
     buka https://muse.ai, lalu login dengan akun Muse tersebut.
   - Setelah itu login tersimpan di profil tersebut — tidak perlu
     login ulang tiap kali buka.
4. **Jalankan `buka-muse.bat`** (klik ganda), pilih nomor 1/2/3.
   Muse yang bersangkutan terbuka di jendela Chrome sendiri, sudah login.

## Kalau profilnya tidak cocok

- Kalau pilih nomor 2 ternyata membuka Muse 1, berarti urutan profil di
  laptop Bos berbeda. Edit `buka-muse.bat` dengan Notepad dan ubah
  `--profile-directory="Profile 1"` menjadi nama profil yang benar
  (`Default`, `Profile 1`, `Profile 2`, ...).
- Kalau Chrome tidak ditemukan, edit baris `set "CHROME=..."` di file
  yang sama sesuai lokasi Chrome di laptop Bos.
- Kalau profil belum ada, Chrome akan membuatnya saat pertama dibuka —
  tinggal login Muse di jendela itu sekali, setelah itu tersimpan.

## Di HP

Launcher ini khusus laptop Windows. Di HP, cara yang sama berlakunya:
satu browser satu akun — seperti sekarang, Chrome untuk Muse pertama
dan Samsung Internet untuk Ren.
