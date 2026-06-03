# 💻 KlikPajakku! — Portal Pajak Digital Inklusif & Aksesibel

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![HTML5](https://img.shields.io/badge/HTML5-supported-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/HTML5)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v3-blueviolet.svg)](https://tailwindcss.com/)
[![Accessibility](https://img.shields.io/badge/Accessibility-A11Y-green.svg)](https://www.w3.org/WAI/standards-guidelines/wcag/)

**KlikPajakku!** (sebelumnya dikenal sebagai *SAPA PAJAK*) adalah sebuah *high-fidelity front-end web prototype* untuk simulasi perhitungan dan pelaporan SPT Tahunan PPh 21 Wajib Pajak Orang Pribadi di Indonesia. 

Proyek ini dirancang secara khusus untuk mengatasi hambatan aksesibilitas digital yang sering dihadapi oleh **Lansia** dan **Penyandang Buta Warna**. Melalui antarmuka yang bersih, intuitif, dan didukung oleh **Panel Aksesibilitas Adaptif**, KlikPajakku! menghadirkan pengalaman perpajakan mandiri yang ramah, transparan, dan inklusif bagi seluruh lapisan masyarakat.

---

## 🎨 Fokus Aksesibilitas (A11Y)

KlikPajakku! menempatkan inklusivitas sebagai prioritas utama melalui fitur aksesibilitas khusus:

1. **👴 Ramah Lansia (Elderly Friendly)**
   * **Font Resizer**: Pengguna dapat mengubah ukuran tulisan situs ke dalam 3 tingkatan: **Normal (100%)**, **Sedang (125%)**, dan **Besar (150%)** secara proporsional menggunakan satuan relatif (`rem`/`em`) tanpa merusak tata letak.
   * **Alur Sederhana**: Pengisian SPT dipandu menggunakan wisaya (*wizard*) bertahap yang bersih dengan ruang kosong (*white space*) luas untuk mempermudah fokus.
   * **Navigasi Keyboard**: Seluruh tombol, formulir, dan tautan mendukung navigasi penuh menggunakan tombol `Tab` dengan indikator fokus visual yang tebal dan jelas.

2. **🔊 Bantuan Suara (Voice Reader / Text-to-Speech)**
   * **Universal Event Delegation**: Memanfaatkan **Web Speech API** bawaan browser untuk membaca isi teks secara otomatis dalam Bahasa Indonesia (`id-ID`).
   * **Multi-Interaksi**: Suara akan aktif saat kursor diarahkan (*mouseover* / hover) pada desktop, ketika elemen diketuk (*click* / tap) pada layar perangkat seluler (HP), atau saat elemen difokuskan (`focusin`) melalui keyboard.
   * **Debounce Anti-Gagap**: Dilengkapi penundaan cerdas (150ms) agar suara pembacaan mengalir lancar dan tidak tumpang tindih saat pengguna menggerakkan kursor dengan cepat.

3. **👁️ Mode Buta Warna (Colorblind Mode)**
   * **Toggle Grayscale**: Mengubah seluruh tampilan situs menjadi hitam, putih, dan abu-abu (grayscale) secara penuh untuk memastikan informasi kontras visual tidak terpengaruh oleh bias warna merah-hijau.
   * **Indikator Non-Warna**: Status laporan tidak hanya bergantung pada warna merah/hijau, melainkan diperkuat dengan tulisan eksplisit (`SUDAH DILAPORKAN`, `BELUM DILAPORKAN`, `LUNAS / BERHASIL`) dan simbol visual (`✓`, `✗`, `!`).

---

## 🚀 Fitur Utama Aplikasi

* **🔐 Login Prototipe Cepat**:
  * Fitur simulasi masuk instan dengan data akun demo (`1234567890123456` / `rahasia`) yang terisi otomatis.
  * Dukungan masuk otomatis langsung dengan mengklik tombol "Masuk" tanpa perlu mengetik secara manual.
* **📊 Dashboard Ringkasan**:
  * Memantau status laporan SPT tahun berjalan, batas waktu lapor (31 Maret 2026), estimasi tagihan, dan catatan laporan terakhir.
* **📝 5-Step Tax Wizard (Kalkulator & Lapor)**:
  * **Langkah 1 (Identitas)**: Input NIK/NPWP 15-16 digit terintegrasi validasi format.
  * **Langkah 2 (Penghasilan)**: Input penghasilan bruto bulanan, penghasilan tambahan, dan status PTKP.
  * **Langkah 3 (Kalkulasi)**: Perhitungan PPh 21 menggunakan tarif progresif **UU HPP No. 7 Tahun 2021** (lapisan tarif 5% hingga 35%). Menyediakan saran pengisian pajak otomatis secara *real-time*.
  * **Langkah 4 (Konfirmasi)**: Ringkasan SPT komprehensif sebelum laporan dikirimkan.
  * **Langkah 5 (Pembayaran)**: Integrasi metode pelunasan simulasi yang mencakup Bank Umum (BCA, Mandiri, BNI, BRI, BSI, CIMB), Bank Digital (Jenius, digibank, SeaBank, Allo, Neo, Jago), E-Wallet & QRIS (dengan pratinjau kode QR dan kode billing acak), serta Kantor Pos/Teller.
* **📜 Riwayat SPT**:
  * Dashboard tabel dinamis yang menyimpan rekam jejak pengiriman SPT, status pembayaran, dan tanggal lapor secara lokal.
* **📖 Panduan & Glosarium**:
  * Memuat referensi tabel PTKP lengkap, lapisan tarif progresif UU HPP, glosarium istilah perpajakan, serta FAQ interaktif.

---

## 🛠️ Tech Stack & Arsitektur

Aplikasi ini dibangun menggunakan arsitektur modern berbasis klien (*client-side*) murni tanpa ketergantungan pada backend eksternal, sehingga menjamin privasi data simulasi pengguna:

* **Core Structure**: HTML5 (Semantik)
* **Styling & Layout**: CSS3 kustom dengan dukungan utilitas kelas dari **Tailwind CSS v3** (CDN).
* **Interactive Logic**: Vanilla JavaScript (ES6)
* **State Management**: LocalStorage API untuk persistensi data login, preferensi aksesibilitas, data SPT, dan riwayat laporan.
* **Voice Engine**: Web Speech API (`SpeechSynthesis`) bawaan web browser modern.

---

## 🏃 Cara Menjalankan Proyek Secara Lokal

Karena aplikasi ini sepenuhnya berbasis *client-side*, Anda dapat menjalankannya langsung di browser Anda:

### Metode 1: Buka File Langsung
Double-click atau buka berkas `index.html` menggunakan browser favorit Anda (Chrome, Edge, Firefox, atau Safari).

### Metode 2: Menggunakan HTTP Server Lokal
Untuk pengalaman terbaik (khususnya untuk memastikan Web Speech API berjalan mulus dengan beberapa kebijakan browser terkait berkas lokal):

1. Pastikan Anda memiliki **Python** atau **Node.js** terinstal.
2. Jalankan perintah server di direktori proyek:
   * **Python**:
     ```bash
     python -m http.server 8000
     ```
   * **Node.js (npx)**:
     ```bash
     npx http-server -p 8000
     ```
3. Buka peramban Anda di: `http://localhost:8000`

---

## ⚠️ Disclaimer
KlikPajakku! merupakan **high-fidelity front-end prototype** untuk kebutuhan simulasi dan evaluasi interaksi pengguna (UI/UX). Aplikasi ini **tidak mengirimkan data ke server luar**, **tidak memproses transaksi keuangan asli**, dan **tidak terhubung ke sistem Direktorat Jenderal Pajak (DJP) resmi**.

---
*Proyek dikembangkan untuk mendukung inovasi layanan publik perpajakan digital yang inklusif.*
