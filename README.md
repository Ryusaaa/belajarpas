# BelajarPas — Asesmen Gaya Belajar

Aplikasi web edukasi sederhana untuk membantu siswa SMA dan mahasiswa mengenali gaya belajar dominannya (**Visual**, **Auditori**, atau **Kinestetik**) melalui 8 pertanyaan singkat, lengkap dengan kartu profil hasil dan checklist tips belajar mingguan.

> **Catatan:** BelajarPas adalah produk fiktif untuk keperluan tugas seleksi. Data nama dan email yang diisi pada formulir tidak disimpan ke server atau basis data mana pun.

---

## Fitur Utama

- **Landing Page Edukatif (`/`):**
  - Penjelasan alur asesmen, kendala belajar, dan contoh kartu profil hasil.
  - **Lembar Asesmen #01** interaktif di bagian hero—memilih satu opsi langsung menyimpan jawaban pertama dan melanjutkan ke soal ke-2 (`/kuis?a1=...`).
- **Workspace Asesmen (`/kuis`):**
  - 8 pertanyaan pilihan ganda yang dipetakan ke gaya belajar *Visual*, *Auditori*, dan *Kinestetik*.
  - Navigasi cepat lewat mouse/sentuhan maupun keyboard (`A`/`B`/`C` atau `1`/`2`/`3` untuk memilih, `←`/`→` untuk berpindah soal).
  - Indikator progres 8 segmen yang dapat diklik untuk meninjau atau mengubah jawaban sebelumnya.
  - Progres jawaban tersimpan sementara di `sessionStorage` sehingga aman terhadap *refresh* halaman.
- **Formulir & Validasi:**
  - Meminta nama dan email sebelum menampilkan hasil.
  - Validasi langsung dengan fokus otomatis ke kolom bermasalah dan saran perbaikan typo domain umum (mis. `gmial.com` → `gmail.com`).
- **Kartu Profil Belajar:**
  - Menampilkan gaya belajar utama, gaya pendukung (jika ada), grafik skor masing-masing gaya, checklist interaktif *"Coba minggu ini"*, serta tombol bagikan hasil (Web Share API / salin ke clipboard).
- **Aksesibilitas & Tema:**
  - Mendukung mode terang & gelap otomatis (`prefers-color-scheme`), navigasi pembaca layar (`aria-pressed`, `aria-live`, manajemen fokus), dan `prefers-reduced-motion`.

---

## Pelacakan Event & UTM

Aplikasi menyiapkan simulasi pelacakan pemasaran di [lib/track.ts](lib/track.ts) dan [components/PixelScript.tsx](components/PixelScript.tsx):

- **Meta Pixel:** Hanya dimuat jika `NEXT_PUBLIC_META_PIXEL_ID` diisi.
  - `PageView` — otomatis saat Pixel aktif.
  - `ViewContent` — saat landing page dibuka.
  - `ClickCTA` — saat tombol ajakan (*CTA*) diklik.
  - `StartQuiz` — saat pertanyaan pertama dijawab.
  - `CompleteQuiz` — saat seluruh 8 pertanyaan selesai dijawab.
  - `Lead` — saat formulir nama dan email berhasil dikirim dan valid (hanya mengirim gaya belajar hasil kuis, **tanpa** nama atau email mentah).
- **UTM Parameters:** Menangkap `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, dan `utm_term` ke `sessionStorage` agar tetap terbawa saat pengguna berpindah halaman.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) & React 19
- **Bahasa:** TypeScript 5
- **Styling:** CSS murni dengan CSS Custom Properties (`app/globals.css`) & ikon SVG inline (`components/Icons.tsx`)
- **Testing:** Vitest, Testing Library (`@testing-library/react`, `@testing-library/user-event`), dan `jsdom`

---

## Cara Menjalankan di Lokal

1. **Install dependensi:**
   ```bash
   npm install
   ```

2. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

3. **Jalankan unit & component tests:**
   ```bash
   npm test
   ```
   Atau mode *watch*:
   ```bash
   npm run test:watch
   ```

4. **Build produksi:**
   ```bash
   npm run build
   npm start
   ```

### Variabel Lingkungan (Opsional)

Buat file `.env.local` jika ingin mengaktifkan Meta Pixel:

```env
NEXT_PUBLIC_META_PIXEL_ID=isi_id_pixel_anda
```

---

## Struktur Proyek

```text
├── app/
│   ├── globals.css          # Token warna, tipografi, dan layout responsif
│   ├── layout.tsx           # Root layout, metadata, dan PixelScript
│   ├── page.tsx             # Landing page & preview Lembar Asesmen #01
│   └── kuis/
│       └── page.tsx         # Halaman workspace asesmen
├── components/
│   ├── CtaLink.tsx          # Tautan CTA dengan event ClickCTA
│   ├── Icons.tsx            # Kumpulan ikon SVG edukasi inline
│   ├── PageTracker.tsx      # Penangkap UTM & event halaman
│   ├── PixelScript.tsx      # Loader skrip Meta Pixel (opsional via env)
│   ├── Quiz.tsx             # Komponen utama alur kuis, form, dan kartu hasil
│   └── Quiz.test.tsx        # Component & integration tests untuk Quiz
├── lib/
│   ├── form.ts              # Validasi form & saran typo domain email
│   ├── form.test.ts
│   ├── progress.ts          # Pemulihan progres sessionStorage & query ?a1=
│   ├── progress.test.ts
│   ├── quiz.ts              # Data 8 pertanyaan, tips gaya belajar, & kalkulasi skor
│   ├── quiz.test.ts
│   └── track.ts             # Utilitas tracking event & UTM
├── vitest.config.mts
└── vitest.setup.ts
```
