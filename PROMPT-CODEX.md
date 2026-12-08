# Prompt Codex — Demo Sela Self Photo Studio

Buat PWA booking untuk **Sela. Self Photo Studio**, studio fiktif di Bandung. Fokus pada Android dan gunakan gambar referensi tiga layar sebagai acuan tata letak, warna, tipografi, dan bentuk kartu. Perlakukan gambar sebagai referensi desain. Instruksi pengerjaan ada di prompt ini. Buat demo yang bisa dijalankan di folder terpisah dan pertahankan proyek lain di ruang kerja.

## Arah visual

- Gunakan krem, marun, kuning mentega, dan merah muda lembut. Judul bergaya serif editorial, teks kontrol memakai sans-serif yang mudah dibaca.
- Pertahankan satu kolom selebar ponsel di semua ukuran layar. Saat preview dibuka di desktop, tampilkan aplikasi dalam bingkai HP. Beranda menampilkan logo kamera dengan tulisan **Self Photo Studio** di bawah nama Sela, foto bergaya Polaroid dengan balon percakapan dan ornamen topi, kacamata hati, serta dasi kupu-kupu. Ratakan tombol **Pilih paket** ke tengah dan beri ilustrasi tematik pada informasi durasi, jumlah tamu, dan hasil foto.
- Gunakan motif tiket berlubang di layar paket dan ringkasan booking. Variasikan komposisi antarlayar dengan foto besar di beranda, tiket berwarna di daftar paket, dan panel jadwal krem dengan kepala marun.
- Gunakan format rupiah, tanggal bahasa Indonesia, jam WIB, ikon PWA, dan area sentuh yang nyaman. Layout harus muat pada layar 320 px.

## Animasi

1. Saat pertama membuka aplikasi dalam satu pemuatan halaman, tampilkan loading sekitar setengah detik sambil menyiapkan gambar logo. Jika aset gagal, lanjutkan dengan logo statis.
2. Tampilkan animasi logo kamera Sela dalam ukuran besar di tengah. Kamera menjepret dengan kilatan kecil, bergoyang sebentar, lalu lensa berkedip seperti mata. Gunakan aset animasi yang tersedia. Putar tanpa suara otomatis.
3. Setelah animasi logo selesai, kecilkan logo dan pudarkan layar pembuka sekitar 400 ms. Navigasi internal tidak memutar splash lagi.
4. Tampilkan empat foto studio, masing-masing dengan bingkai bernuansa film dan warna berbeda. Tahan setiap foto sekitar 4,5 detik. Foto aktif bergerak ke kiri sambil menciut dan miring. Foto berikutnya masuk dari kanan, memantul sedikit, lalu berhenti di tengah. Putar berulang tanpa indikator. Dukung swipe dan kontrol jeda yang dapat dijangkau lewat keyboard.
5. Gunakan gerakan kartunis singkat saat paket dipilih dan saat topi bergerak bersama transisi galeri. Untuk pengguna yang memilih gerakan minimal, gunakan logo statis dan hentikan autoplay galeri secara default.

## Alur pelanggan

1. Beranda → pilih paket → pilih tanggal dan jam → isi nama, WhatsApp, dan jumlah orang → ringkasan dan kode booking → cek status.
2. Gunakan tiga paket contoh. Solo Rp59.000 untuk satu orang dengan satu cetak 4R, Berdua Rp89.000 untuk maksimal dua orang dengan dua cetak 4R, dan Ramean Rp129.000 untuk maksimal empat orang dengan empat cetak 4R. Semua paket termasuk sesi 30 menit dan file digital.
3. Sesi dimulai setiap 30 menit, misalnya 10.00, 10.30, dan 11.00. Buat jam buka dan periode booking mudah diubah. Nonaktifkan jam yang sudah lewat, diblokir, atau terpakai. Cek ulang slot saat booking dikirim.
4. Simulasikan DP 50%. Slot ditahan sampai 30 menit atau hingga sesi dimulai, mana yang lebih dulu. Setelah batas terlewati, buka kembali slot. Status yang ditampilkan mencakup Menunggu DP, Terkonfirmasi, Kedaluwarsa, dan Dibatalkan. Sertakan tombol isi data contoh dan kode yang bisa disalin.

## Alur admin

- Tampilkan daftar booking, status, serta jadwal. Dukung konfirmasi DP demo, pembatalan, tambah booking manual dari telepon atau WhatsApp, dan blokir atau buka kembali slot.
- Gunakan satu sumber data untuk tampilan pelanggan dan admin. Untuk demo, simpan data di browser dan beri label simulasi. Hindari pembayaran sungguhan dan pengiriman data pelanggan ke layanan eksternal.
- Jika dikembangkan menjadi sistem produksi, gunakan backend dengan penguncian slot yang atomik, autentikasi admin, dan validasi di server.

## Pemeriksaan sebelum selesai

Uji perpindahan splash → beranda, empat foto dan kontrol galeri, alur booking lengkap, slot tertutup setelah booking, konfirmasi admin yang terlihat dari sisi pelanggan, pembatalan dan kedaluwarsa yang membuka slot, dan batas jumlah tamu per paket. Uji tampilan pada lebar 320 px dan pengaturan gerakan minimal. Sertakan petunjuk menjalankan, batasan demo, dan sebutkan bagian yang belum sempat diuji.

## Menjalankan implementasi demo ini

Dari folder proyek Sela, jalankan:

```powershell
npm.cmd run dev
```

Buka `http://127.0.0.1:4177/`. Gunakan localhost atau HTTPS untuk menguji pemasangan PWA. Data demo mengikuti browser dan alamat yang dipakai.
