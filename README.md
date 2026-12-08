# Sela. Self Photo Studio

Demo aplikasi booking untuk studio foto mandiri fiktif. Pelanggan membuka tautan, memilih paket dan slot 30 menit, lalu mendapat kode untuk mengecek status. Admin studio bisa memasukkan booking manual, mengonfirmasi DP demo, membatalkan booking, dan memblokir slot.

## Jalankan demo

Gunakan Node.js, lalu jalankan perintah ini dari folder proyek.

```powershell
npm.cmd run dev
```

Buka [Sela di localhost](http://127.0.0.1:4177/). Pada layar lebar, demo tampil di dalam bingkai HP. Kalau port 4177 terpakai, jalankan `npm.cmd run dev -- 4178`.

## Deploy ke Vercel

Pilih akar repo Sela sebagai Root Directory. Konfigurasi di `vercel.json` menjalankan `npm run build` dan menerbitkan isi `dist/` sebagai situs statis. Server di `scripts/serve.mjs` dipakai untuk preview lokal.

## Tampilkan di portofolio

Folder ini adalah situs statis. Sajikan `index.html` dari akar situs dan pertahankan folder `assets/` di sampingnya. Jalankan lewat HTTPS untuk menguji pemasangan PWA di luar localhost.

**Deskripsi proyek**

> Sela adalah demo PWA booking self photo studio dengan galeri foto bergilir, pilihan paket berbentuk tiket, dan alur reservasi yang dirancang untuk layar ponsel. Demo memperlihatkan pengalaman pelanggan dari memilih slot hingga melihat konfirmasi DP oleh admin.

Untuk demo, pilih paket **Berdua** dan satu jam kosong. Gunakan **Isi data contoh**, kirim booking, buka **Admin demo** untuk mengonfirmasi DP, lalu kembali ke **Cek booking** untuk melihat perubahan status.

## Cakupan demo

- Tiga paket dengan sesi 30 menit, file digital, dan cetak 4R.
- Galeri otomatis, ilustrasi studio, animasi logo, dan tampilan berbingkai HP pada layar lebar.
- Penyimpanan booking di browser yang sama. Pembayaran dan akses admin bersifat simulasi.
- Tampilan dasar dapat dibuka offline setelah halaman dan aset tersimpan. Booking pada demo tetap lokal.

Brief yang bisa dipakai ulang tersedia di [Prompt Codex](PROMPT-CODEX.md).
