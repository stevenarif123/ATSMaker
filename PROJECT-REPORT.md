---
title: "ATS Maker"
date: "2026-07-07"
excerpt: "Aplikasi pembuat resume dan cover letter modern yang dioptimasi agar lolos sistem ATS (Applicant Tracking System), dengan dukungan pratinjau real-time, ekspor PDF/Word, dan analisis skor kelayakan otomatis."
coverImage: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=1200"
tags: ["Next.js", "React", "Tailwind CSS", "DaisyUI", "Firebase", "jsPDF"]
demoUrl: "https://stevenarif.my.id/atsmaker/"
repoUrl: "https://github.com/stevenarif123/ATSMaker"
status: "Completed"
featured: true
---

# ATS Maker: ATS-Friendly Resume & Cover Letter Builder

ATS Maker adalah aplikasi web modern berbasis Next.js yang dirancang khusus untuk mempermudah pencari kerja membuat curriculum vitae (CV) dan surat lamaran kerja yang dioptimasi penuh untuk sistem Applicant Tracking System (ATS). Aplikasi ini dideploy secara statis (`output: 'export'`) di subfolder kustom `/atsmaker` dengan penanganan perutean khusus menggunakan konfigurasi `.htaccess`.

## 🎯 Masalah (The Challenge)

Banyak pencari kerja yang memiliki kompetensi tinggi langsung tereliminasi pada tahap awal seleksi administrasi hanya karena CV mereka tidak dapat dibaca oleh software penyaring otomatis perusahaan (ATS). Beberapa kendala utama meliputi:
- Penggunaan layout kolom ganda, tabel rumit, dan elemen dekoratif non-standar yang membingungkan parser ATS.
- Format ekspor PDF yang merusak struktur pembacaan teks asli (*broken text encoding*).
- Kurangnya pemahaman kandidat mengenai kelengkapan bagian CV penting yang diwajibkan oleh mesin penyaring.
- Aplikasi builder CV profesional yang ada di pasaran umumnya berbayar mahal atau membutuhkan pendaftaran akun yang rumit sebelum dokumen bisa diunduh.

## 🛠️ Peran Anda & Teknologi

Dalam proyek ini, peran saya adalah sebagai **Lead Fullstack Developer & UI/UX Designer** yang bertanggung jawab merancang arsitektur, mendesain antarmuka premium, serta mengimplementasikan logika ekspor dokumen secara prosedural.

### Teknologi yang Dipilih:
- **Next.js & React**: Digunakan untuk membangun arsitektur aplikasi Single Page Application (SPA) yang modular, performa render yang instan, serta mendukung ekspor statis penuh.
- **Tailwind CSS & DaisyUI**: Digunakan untuk merancang visual web bertema *Premium & Elegant Light Mode* dengan efek kaca halus (*glassmorphism*), pola grid latar belakang yang modern, dan animasi transisi yang interaktif (*hover-lift*).
- **Firebase Firestore**: Digunakan sebagai penyimpanan terdesentralisasi untuk mencatat statistik harian, pelacakan aksi unduh, dan visualisasi distribusi geografi kunjungan pengguna pada dasbor admin.
- **jsPDF & Mammoth**: Pustaka utama yang diintegrasikan secara kustom untuk merender lembaran kertas resume ke dalam format dokumen PDF standar industri dan berkas Word (DOCX) tanpa merusak keterbacaan teks asli untuk mesin ATS.

## 🚀 Fitur Utama

1. **14 Template Resume Terstandarisasi**: Pilihan tata letak profesional dengan dukungan font dinamis (Serif/Sans-Serif) yang dikonfigurasi untuk keseimbangan margin cetak kertas standar Letter.
2. **Editor Modular & Pratinjau Real-Time**: Kolom pengisian data terstruktur (Pendidikan, Pengalaman, Keahlian, Proyek) yang disajikan berdampingan dengan lembar visual CV 96 DPI yang langsung ter-update seketika.
3. **ATS Score Analysis**: Sistem penilaian otomatis berskala 0-100 yang memindai kelengkapan komponen resume dan memberikan saran perbaikan interaktif secara langsung.
4. **Ekspor Multi-Format Gratis**: Fitur cetak gratis sepuasnya tanpa iklan ke dalam format PDF standar industri yang 100% *parseable* oleh parser ATS, serta format berkas teks Word (DOCX).
5. **Dukungan PWA & Service Worker**: Aplikasi dapat diinstal langsung ke perangkat seluler/desktop dan mendukung operasional luring (*offline capability*) dengan pencegahan tabrakan CORS pada API pelacakan lokasi.

## 📊 Diagram Alur Kerja Aplikasi

```mermaid
graph TD
  Start([Mulai Aplikasi]) --> Home[Halaman Utama / Landing Page]
  Home --> Select[Mulai Builder Resume / Cover Letter]
  Select --> InputForm[Isi Data Informasi Pribadi, Pengalaman, Pendidikan]
  InputForm --> RealtimePreview[Pratinjau CV Seketika di Layar]
  InputForm --> ScoreAnalysis[Analisis Skor ATS Otomatis]
  ScoreAnalysis --> Suggestions[Saran Perbaikan Real-time]
  RealtimePreview --> ExportPDF[Ekspor PDF jsPDF]
  RealtimePreview --> ExportDOCX[Ekspor Word DOCX]
  ExportPDF --> End([Unduh Dokumen Berhasil])
  ExportDOCX --> End
```
