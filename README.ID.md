# ATS Resume Maker

**Pembuat resume dan cover letter gratis, bisa dipakai offline, dan menghasilkan PDF serta file Word yang ramah ATS.**

ATS Maker berjalan sepenuhnya di browser. Anda mengisi data, melihat hasilnya langsung di salah satu dari 14 template, mengecek skor ATS terhadap lowongan kerja, lalu mengekspor ke PDF, DOCX, atau JSON. Data resume Anda tidak pernah keluar dari perangkat Anda.

🔗 **[Buka aplikasinya →](https://stevenarif.my.id/apps/atsmaker/)**

🇬🇧 English version: [README.md](README.md)

## Screenshot

| Halaman utama | Pembuat resume | Cover letter |
|---|---|---|
| ![Halaman utama](screenshoot/landingpage.jpg) | ![Pembuat resume](screenshoot/builder.jpg) | ![Cover letter](screenshoot/coverletter.jpg) |

## Fitur

### Pembuat resume
- **Preview langsung** yang berubah saat Anda mengetik, dengan zoom 30% sampai 100%
- **Bagian resume**: data pribadi dan ringkasan, pengalaman kerja (urutan bisa digeser), pendidikan, keahlian, proyek, sertifikasi, bahasa, tautan, dan **bagian kustom** buatan Anda sendiri
- **Banyak versi**: simpan resume terpisah untuk tiap posisi, lalu buat, duplikat, ganti nama, pindah, atau hapus
- **Contoh resume**: muat contoh yang sudah terisi dari menu untuk melihat bentuk resume yang lengkap
- **Simpan otomatis** ke penyimpanan browser setiap ada perubahan

### 14 template dalam 5 kategori

| Kategori | Template | Tata letak |
|---|---|---|
| Professional | Classic, Professional | Satu kolom, Times |
| Contemporary | Modern, Minimal | Satu kolom, Helvetica |
| Creative | Red Accent, Purple Accent, Rose Modern | Satu kolom, Helvetica |
| Compact | Orange Compact, Indigo Modern, Emerald Compact, Amber Compact | Dua kolom |
| Sidebar | Teal Sidebar, Slate Sidebar, Cyan Sidebar | Sidebar |

### Skor ATS
Skor berbasis aturan dengan nilai maksimal 100, dihitung ulang setiap Anda mengedit:

| Kategori | Poin | Yang dicek |
|---|---|---|
| Kelengkapan bagian | 20 | Kontak, ringkasan, dan bagian utama sudah terisi |
| Kedalaman bullet | 25 | Jumlah dan panjang bullet, kata kerja aktif, hasil yang terukur |
| Keamanan format | 20 | Tidak ada emoji, simbol garis kotak atau dekoratif, dan karakter khusus di nama |
| Relevansi pengalaman | 20 | Pengalaman terbaru (5 tahun terakhir) dengan deskripsi yang detail |
| Panjang | 15 | Jumlah bagian yang terisi dan total panjang teks |

Tempel deskripsi lowongan untuk mendapatkan **persentase kecocokan kata kunci** dan daftar kata kunci yang belum ada. Panel skor menampilkan hingga 10 saran perbaikan yang konkret.

### Pembuat cover letter
- Tiga template: **Formal**, **Modern**, **Minimal**
- Memakai nama dan kontak dari resume yang sedang aktif
- Bisa buat, duplikat, impor, dan ekspor cover letter, sama seperti resume

### Ekspor dan backup
- **PDF**: dibuat sebagai teks asli dengan jsPDF (bukan gambar tangkapan layar), sehingga bisa dibaca sistem ATS dan tautannya tetap bisa diklik
- **DOCX**: dokumen Word yang bisa diedit, untuk resume maupun cover letter
- **JSON**: backup data atau pindahkan ke browser lain, lalu impor kembali

### Offline dan bisa di-install
- Edit, preview, penilaian skor, dan ekspor semuanya berjalan di perangkat, jadi aplikasi tetap jalan kalau koneksi terputus saat sedang dibuka. Membuka aplikasi pertama kali dalam keadaan offline belum didukung.
- Bisa di-install sebagai PWA di desktop maupun HP

## Privasi

- Isi resume dan cover letter hanya disimpan di `localStorage` browser Anda. Tidak ada akun dan tidak ada salinan di server.
- Menghapus data browser akan menghapus resume Anda, jadi **rutinlah ekspor backup JSON**.
- Jika Firebase dikonfigurasi, aplikasi mencatat **statistik penggunaan anonim**: kunjungan halaman, jumlah ekspor, jenis perangkat, dan perkiraan lokasi (negara dan kota, dari alamat IP). Isi resume tidak pernah dikirim. Lihat [ANALYTICS-SETUP.md](ANALYTICS-SETUP.md).

## Teknologi

| Bagian | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, static export) dengan React 19 |
| Styling | Tailwind CSS 4 dengan daisyUI 5 |
| State | Zustand 5 dengan middleware `persist` (`localStorage`) |
| Form | react-hook-form |
| Drag and drop | @dnd-kit |
| PDF | jsPDF (render berbasis teks) |
| Word | docx |
| Analytics (opsional) | Firebase Firestore |

## Mulai menjalankan

Kebutuhan: Node.js 20 atau lebih baru, dan npm.

```bash
git clone https://github.com/stevenarif123/ATSMaker.git
cd ATSMaker
npm install
npm run dev
```

Buka <http://localhost:3000/apps/atsmaker>. Aplikasi selalu berjalan di base path `/apps/atsmaker`, termasuk saat development.

### Script

| Perintah | Fungsinya |
|---|---|
| `npm run dev` | Menjalankan server development |
| `npm run build` | Build situs statis ke `out/` dan menyalin `.htaccess` ke dalamnya |
| `npm run lint` | Menjalankan ESLint |

### Opsional: analytics dan dashboard admin

Salin `.env.example` menjadi `.env.local`, lalu isi dengan data project Firebase Anda. Tanpa file ini, analytics otomatis mati dan aplikasi tetap berjalan normal. Panduan lengkapnya, termasuk security rules Firestore di [`firestore.rules`](firestore.rules), ada di [ANALYTICS-SETUP.md](ANALYTICS-SETUP.md). Dashboard ada di `/apps/atsmaker/admin`.

## Deploy (Apache / Hostinger)

`next build` menghasilkan situs statis penuh di `out/` (`output: 'export'`), jadi tidak butuh server Node.

1. Jalankan `npm run build`.
2. Upload isi folder `out/` ke `public_html/apps/atsmaker/` di hosting Anda.
3. Pastikan `out/.htaccess` ikut ter-upload. Script `postbuild` menyalinnya dari `public/.htaccess`.

`.htaccess` ini mengarahkan URL bersih seperti `/apps/atsmaker/builder` ke file hasil ekspor `builder.html`:

```apache
RewriteEngine On
RewriteBase /apps/atsmaker/
Options +FollowSymLinks -MultiViews -Indexes

RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{DOCUMENT_ROOT}/apps/atsmaker/$1.html -f
RewriteRule ^(.*)/?$ $1.html [L]

ErrorDocument 404 /apps/atsmaker/404.html
```

**Mau deploy ke path lain?** Ubah `basePath` di `next.config.js`, lalu ganti path yang sama di `public/.htaccess`, `public/manifest.json`, `public/sw.js`, URL ikon dan manifest di `src/app/layout.tsx`, serta URL service worker di `src/lib/use-service-worker.ts`.

> Script `postbuild` memakai perintah `copy` milik Windows. Di macOS atau Linux, salin `public/.htaccess` ke `out/.htaccess` secara manual setelah build.

## Tips resume yang ramah ATS

- Pakai nama bagian yang umum (Experience, Education, Skills) dan tata letak yang sederhana.
- Awali bullet dengan kata kerja aktif dan sertakan hasil yang terukur, misalnya: "Memimpin tim 5 orang dan menyelesaikan proyek 2 minggu lebih cepat".
- Sesuaikan resume untuk tiap lowongan: tempel deskripsi lowongan dan lengkapi kata kunci yang belum ada.
- Cukup satu halaman untuk posisi junior, maksimal dua halaman untuk posisi senior.
- Buka PDF hasil ekspor dan pastikan teksnya bisa diblok (diseleksi) sebelum dikirim.

## Kontribusi

Laporan bug dan pull request sangat diterima. Buka issue di [GitHub](https://github.com/stevenarif123/ATSMaker/issues) atau kirim pull request.

## Kredit

- **Hermanto Steven Lisu Allo Arif**: pembuat dan pengelola.
- **cto.new dan Claude Opus 4.5**: membangun versi pertama aplikasi ini.
- **Claude Opus 5.5** (lewat Claude Code): melanjutkan pengembangan, antara lain
  - security rules Firestore yang lebih ketat, sehingga counter analytics tidak bisa dipalsukan atau di-reset
  - perbaikan analytics, supaya hari yang diawali dengan ekspor tetap muncul di dashboard
  - README ini, ditulis ulang sesuai kondisi aplikasi sekarang
  - perbaikan ekspor PDF: kertas A4, tanggal yang mudah dibaca ("Apr 2022 – Present"), judul dan penulis dokumen, serta email yang bisa diklik

## Lisensi

Dirilis di bawah [Lisensi MIT](LICENSE). © 2026 Hermanto Steven Lisu Allo Arif
