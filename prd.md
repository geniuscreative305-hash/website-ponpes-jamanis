# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## Sistem Informasi & Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq
*(Babakan Jamanis Parigi)*

---

# ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)

## 1. Nama Projek & Problem Statement
- **Nama Projek:** Portal Resmi & CMS Pondok Pesantren Riyadlushorfi Wal Mantiq *(Babakan Jamanis Parigi)*.
- **Masalah yang Diselesaikan:**
  1. Ketiadaan pusat informasi digital resmi yang cepat, terpercaya, dan terindeks optimal di mesin pencari Google bagi masyarakat umum, wali santri, dan calon santri baru (mulai jenjang RA, MI, MTs/SMP, MA, Perguruan Tinggi, hingga kajian Takhassus).
  2. Pengelola pesantren membutuhkan kendali penuh ala CMS WordPress (mengubah menu navigasi bertingkat, pengumuman berjalan, sambutan pengasuh, profil lembaga, data asatidz, dokumen PDF, berita, dan agenda) tanpa menyentuh kode program.
  3. Kebutuhan benteng keamanan tingkat tinggi terhadap ancaman *deface*, injeksi *script* judi online, serangan *brute-force*, dan pembatasan biaya operasional agar berjalan optimal di **Vercel (Hobby/Free Tier maupun Pro)**.

---

## 2. Peran Pengguna (User Roles & Hak Akses RBAC)

| Peran | Akses & Lingkup Wewenang |
| :--- | :--- |
| **Publik (Masyarakat, Wali Santri, Calon Santri)** | Mengakses seluruh halaman publik, membaca berita dengan Mode Baca Nyaman (`A-` / `A+` / Reset), melihat jadwal sholat & pengajian rutin, menjelajahi direktori Asatidz aktif, melihat profil lembaga, mengunduh dokumen PDF resmi, dan menuju portal pendaftaran PSB eksternal. Tidak memiliki akses ke rute login maupun pembuatan akun. |
| **Editor** | Masuk melalui rute rahasia admin. Hanya berwenang mengelola konten harian: **Berita (`posts`)**, **Agenda (`events`)**, **Jadwal Pengajian Rutin (`routine_schedules`)**, dan **Galeri Foto (`galleries`)** beserta upload media gambar terkait. |
| **Super Admin** | Akses penuh ke seluruh modul: Pengaturan Global & Identitas Situs (`site_settings`), Menu Navigasi Bertingkat (`navigation_menus`), Page Builder (`pages`), Lembaga Pendidikan (`institutions`), Dewan Pengasuh & Asatidz (`asatidz`), Pusat Dokumen PDF (`documents`), Berita, Agenda, Jadwal Pengajian, Galeri, Manajemen Pengguna (`users`), dan Log Audit (`audit_logs`). |

---

## 3. Arsitektur & Lingkungan Kerja
- **Framework Full-Stack:** Next.js (App Router) + TypeScript + Tailwind CSS.
- **Database Utama:** PostgreSQL Serverless pada **Neon** dengan koneksi SSL (`require`) & *connection pooling*, dikelola melalui **Drizzle ORM** (*Parameterized Queries* 100%).
- **Penyimpanan Media & Dokumen:** **Vercel Blob** (CDN) dengan penghapusan file lama otomatis (*auto-cleanup*) saat media/dokumen diganti atau item dihapus.
- **Hosting & Strategi Caching:** **Vercel (Hobby/Free Tier & Pro)** memanfaatkan **React Server Components (RSC)** + **On-Demand ISR (`revalidateTag` / `revalidatePath`)** untuk meminimalkan *Function Invocation* dan memberikan kecepatan muat tinggi.
- **Target Perangkat:** 100% *Mobile-Responsive* (tampilan optimal di layar ponsel maupun desktop/laptop).
- **Struktur Direktori Modular:**
  - `src/app/(public)/` — Rute publik (`page.tsx`, `berita/`, `berita/[slug]/`, `agenda/`, `pendidikan/[slug]/`, `asatidz/`, `info-psb/`, `unduhan/`, `[...slug]/`), serta `src/app/sitemap.ts` dan `src/app/robots.ts`.
  - `src/app/[secret-admin]/` — Panel kontrol CMS tertutup & halaman login tersembunyi (dikendalikan via `ADMIN_SECRET_PATH`; akses `/admin`, `/login`, `/wp-admin` mengembalikan `404 Not Found`).
  - `src/app/api/` — Route handlers terproteksi RBAC untuk mutasi data, autentikasi, upload gambar, dan *client-token upload* PDF.
  - `src/db/` — Koneksi Neon (`index.ts`), skema Drizzle (`schema.ts`), dan *Safe Migrate & Conditional Seed* (`seed.ts`).
  - `src/lib/` — Utilitas keamanan: Argon2id/bcrypt password hashing, JWT sesi HTTP-Only, rate limiter berbasis database Neon, sanitasi DOMPurify server-side, validasi *magic bytes*, helper Vercel Blob cleanup, dan helper jadwal sholat Parigi/Pangandaran.
  - `src/components/` — Terpisah tegas antara komponen publik (`public/`) dan komponen admin (`admin/`).

---

## 4. Alur Kerja Aplikasi (User Flow)

### A. Alur Pengunjung Publik
1. Membuka beranda (`/`): melihat *Top Announcement Bar* (jika aktif), Header 2 baris + Menu Dropdown multi-level, Hero Banner, Sambutan Pengasuh (2 kolom), 5 Pilar Keunggulan, Kisi Lembaga Pendidikan dengan tab filter (*Semua*, *Pendidikan Formal*, *Kajian Kepesantrenan*), Pita Statistik gelap, Seksi 2 Kolom Berita Terbaru & Agenda Mendatang + Widget Jadwal Sholat (Parigi/Pangandaran) & Jadwal Pengajian Rutin, Galeri Lightbox + Video Profil YouTube, serta Footer multi-kolom.
2. Menelusuri Lembaga Pendidikan (`/pendidikan/[slug]`): memilih jenjang (RA, MI, MTs/SMP, MA, Perguruan Tinggi, atau Takhassus) untuk membaca kurikulum, fasilitas, dokumen terkait, dan klik tombol eksternal ke portal PSB.
3. Menelusuri Direktori Asatidz (`/asatidz`): melihat kartu besar Dewan Pengasuh dan daftar Asatidz/Ustadzah aktif lengkap dengan lencana kitab/mapel serta modal detail biografi keilmuan.
4. Membaca Berita (`/berita` & `/berita/[slug]`): filter kategori, pencarian & paginasi sisi server, serta mengatur ukuran huruf baca dengan kontrol `A-` / `A+` / `Reset`.
5. Mengakses `/info-psb` atau `/unduhan`: mengunduh/mempratinjau brosur atau kalender akademik PDF langsung dari CDN Vercel Blob, atau klik tautan pendaftaran PSB (`target="_blank" rel="noopener noreferrer"`).

### B. Alur Super Admin / Editor
1. Mengakses jalur rahasia `/${ADMIN_SECRET_PATH}` -> login menggunakan username & password -> server memverifikasi *rate limit* IP (maksimal 5 gagal/15 menit), memeriksa hash password, dan menerbitkan sesi token di **HTTP-Only, Secure, SameSite=Strict Cookie**.
2. Mengelola konten melalui Sidebar CMS modern ala WordPress -> setiap simpan/edit akan:
   - Memvalidasi input & mensanitasi HTML dengan `isomorphic-dompurify` di server.
   - Menghapus file lama di Vercel Blob jika gambar/PDF diganti atau data dihapus.
   - Mencatat aktivitas ke `audit_logs`.
   - Memanggil `revalidateTag` / `revalidatePath` agar cache halaman publik langsung terbarui seketika.

---

## 5. Desain Basis Data (Neon PostgreSQL + Drizzle ORM)

Semua tabel dikelola non-destruktif (*Safe Migrate*):

1. **`users`**: `id` (serial PK), `name`, `username` (unique), `password_hash`, `role` (`super_admin` | `editor`), `is_active` (boolean), `created_at`.
2. **`site_settings`**: `id` (serial PK), `site_name`, `tagline`, `tab_title`, `meta_description`, `logo_url`, `favicon_url`, `footer_logo_url`, `address`, `whatsapp_number`, `email`, `social_links_json` (Instagram, YouTube, Facebook, TikTok), `psb_external_url`, `announcement_active` (boolean), `announcement_text`, `announcement_link`, `sambutan_title`, `sambutan_quote`, `sambutan_name`, `sambutan_role`, `sambutan_photo_url`, `video_profil_url`, `stats_json` (array 4-5 metrik statistik), `updated_at`.
3. **`navigation_menus`**: `id` (serial PK), `label`, `url_type` (`internal` | `external`), `slug_or_url`, `parent_id` (nullable self-FK), `sort_order`, `open_new_tab` (boolean), `is_visible` (boolean).
4. **`pages`**: `id` (serial PK), `title`, `slug_url` (unique), `content_html`, `hero_image_url`, `meta_title`, `meta_description`, `is_published` (boolean), `updated_at`.
5. **`institutions`**: `id` (serial PK), `name`, `slug_url` (unique), `category` (`formal` | `kepesantrenan`), `short_desc`, `full_content_html`, `thumbnail_url`, `external_psb_url`, `sort_order`, `is_active` (boolean).
6. **`posts`**: `id` (serial PK), `title`, `slug_url` (unique), `excerpt`, `content_html`, `thumbnail_url`, `category`, `author_id` (FK -> `users.id`), `status` (`draft` | `published`), `meta_title`, `meta_description`, `published_at`, `created_at`.
7. **`events`**: `id` (serial PK), `title`, `slug_url` (unique), `event_date` (timestamp), `location`, `description`, `is_published` (boolean).
8. **`routine_schedules`** *(Fitur Tambahan Disepakati)*: `id` (serial PK), `title`, `day_of_week`, `time_range`, `kitab_or_topic`, `ustadz_name`, `location`, `sort_order`, `is_active` (boolean).
9. **`asatidz`**: `id` (serial PK), `full_name`, `slug_url` (unique), `role_title`, `group_type` (`pengasuh` | `asatidz`), `birth_place`, `birth_date`, `subjects_taught` (jsonb array/text), `biography_html`, `photo_url`, `is_active` (boolean), `sort_order`.
10. **`galleries`**: `id` (serial PK), `title`, `image_url`, `category`, `sort_order`, `created_at`.
11. **`documents`**: `id` (serial PK), `title`, `category` (`PSB` | `Akademik` | `Umum`), `description`, `file_url`, `file_size_kb`, `is_published` (boolean), `created_at`.
12. **`audit_logs`**: `id` (serial PK), `user_id` (FK -> `users.id`), `action`, `target_table`, `target_id`, `details`, `ip_address`, `created_at`.
13. **`login_attempts`** *(Rate-Limiter Serverless)*: `id` (serial PK), `ip_address` (unique/indexed), `failed_count`, `locked_until` (nullable timestamp), `last_attempt_at`.

---

## 6. Aturan Validasi, Keamanan & Logika Khusus

1. **Solusi Limit Upload Vercel 4,5 MB untuk PDF hingga 10 MB (Disepakati):**
   - **Gambar (`WebP`, `PNG`, `JPG/JPEG`, serta `SVG/ICO` khusus favicon; maks 2 MB):** Diunggah via API Route server, diperiksa *MIME type* + *magic bytes* asli sebelum diunggah ke Vercel Blob.
   - **Dokumen PDF (maks 10 MB):** Karena Vercel Serverless API Route memiliki batas payload 4,5 MB, pengunggahan PDF menggunakan mekanisme **Vercel Blob Client Upload (`@vercel/blob/client`)** dengan otorisasi sesi admin di server (`handleUpload` token generator). Setelah unggahan selesai, endpoint verifikasi server memeriksa header awal file melalui `Range: bytes=0-7` untuk memastikan *magic bytes* asli `%PDF-`. Jika tidak valid atau melebihi 10 MB, file otomatis dihapus dari Vercel Blob dan ditolak sebelum masuk tabel `documents`.
2. **Keamanan Login & Perlindungan Jalur Admin:**
   - Tidak ada rute `/register` atau `/signup`. Akun Super Admin perdana dibuat hanya melalui script `seed.ts` dengan env `INITIAL_ADMIN_USER` & `INITIAL_ADMIN_PASS`.
   - Password di-hash dengan **bcryptjs** (cost >= 12) atau **Argon2id**.
   - Rute `/admin`, `/login`, `/wp-admin`, `/wp-login.php` wajib mengembalikan `404 Not Found`. Admin hanya dapat diakses melalui `/${process.env.ADMIN_SECRET_PATH}`.
   - **Rate Limiting Berbasis Neon DB (`login_attempts`):** 5 kali gagal berturut-turut dari IP yang sama memblokir percobaan login IP tersebut selama 15 menit (konsisten di lingkungan serverless Vercel).
3. **Sanitasi HTML & HTTP Security Headers:**
   - Seluruh konten Rich Text Editor (`pages.content_html`, `institutions.full_content_html`, `posts.content_html`, `asatidz.biography_html`) disanitasi di sisi server menggunakan `isomorphic-dompurify`.
   - `next.config.ts` menerapkan **Content-Security-Policy (CSP)** ketat, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Permissions-Policy`.
4. **Widget Jadwal Sholat Parigi/Pangandaran & Pengajian Rutin (Disepakati):**
   - Menghitung/mengambil jadwal sholat wilayah **Parigi / Kabupaten Pangandaran (Jawa Barat)** secara akurat dan di-cache harian (ISR/revalidation) agar hemat *Function Invocation* serta tetap tersedia di halaman beranda/agenda bersama daftar jadwal pengajian rutin (`routine_schedules`).
5. **Safe Migrate & Seeding Kondisional:**
   - Script migrasi dan `src/db/seed.ts` hanya membuat tabel jika belum ada (`CREATE TABLE IF NOT EXISTS` / Drizzle push/migrate aman), dilarang `DROP`/`TRUNCATE`, dan menyisipkan **data contoh lengkap bahasa Indonesia** (jenjang RA, MI, MTs/SMP, MA, Perguruan Tinggi, Takhassus, menu bawaan, Dewan Pengasuh & Asatidz contoh, berita perdana, agenda, jadwal pengajian rutin, halaman Profil/Sejarah, dan dokumen contoh) **hanya jika tabel terkait masih kosong**.
6. **Optimasi SEO Maksimal:**
   - `generateMetadata()` dinamis + Open Graph & Twitter Card pada seluruh rute publik.
   - `src/app/sitemap.ts` dinamis dari database Neon & `src/app/robots.ts` yang memblokir rute admin rahasia & `/api/`.
   - Skema JSON-LD (`EducationalOrganization`, `NewsArticle`, `BreadcrumbList`).

---

## 7. Rencana Antarmuka & Identitas Visual (Anti-AI Emerald Klasik)
- **Palet Warna Resmi:**
  - Deep Pesantren Emerald: `#064E3B` (Pita statistik, Top Announcement Bar, Footer)
  - Vibrant Emerald: `#047857` (Tombol CTA, tab aktif, tautan fokus)
  - Warm Brass Gold: `#B45309` / `#D97706` (Garis aksen tipis, lencana kategori)
  - Latar Belakang: `#FFFFFF` (Pure White) & `#F6F8F7` (Soft Sage Surface)
- **Tipografi:** Font Serif klasik berwibawa (*Playfair Display* / *Cormorant Garamond* via `next/font/google`) untuk judul & identitas pesantren + *Plus Jakarta Sans* untuk isi bacaan & panel admin.
- **Adaptasi Tata Letak dari Gambar Referensi:**
  - Bilah pengumuman tipis di paling atas -> Header navigasi 2 baris di kiri (**PONDOK PESANTREN RIYADLUSHORFI WAL MANTIQ** / **BABAKAN JAMANIS PARIGI**) & menu dropdown kanan (plus drawer mobile).
  - Hero layar penuh dengan tipografi tegas & tombol CTA.
  - Sambutan Pengasuh 2 kolom (foto berbingkai + kutipan).
  - 5 Pilar Keunggulan dengan ikon SVG garis minimalis dalam lingkaran berwarna harmonis.
  - Kisi kartu Lembaga Pendidikan dengan tab filter (*Semua*, *Pendidikan Formal*, *Kajian Kepesantrenan*).
  - Pita Statistik horizontal berlatar `#064E3B`.
  - Tata letak 2 kolom Berita Terbaru & Agenda Mendatang (kotak tanggal kalender) + Panel/Widget Jadwal Sholat Parigi/Pangandaran & Pengajian Rutin.
  - Galeri foto *lightbox* + Video Profil YouTube embed, diikuti Footer multi-kolom.
- **Standar UI/UX:** Ikon SVG tajam konsisten, micro-interactions halus (`hover`, `focus-visible`, transisi `0.2s`), baris tabel responsif terbaca utuh tanpa pemotongan paksa, grid dashboard admin 2–3 kolom rapi, serta fitur **Mode Baca Nyaman (`A-` / `A+` / Reset)** pada halaman baca artikel berita.

---

## 8. Kriteria Pengujian (Checklist Verifikasi)
- [ ] Akses `/admin`, `/login`, `/wp-admin` mengembalikan status `404 Not Found`; akses `/${ADMIN_SECRET_PATH}` menampilkan login admin.
- [ ] Login gagal 5x berturut-turut memblokir IP selama 15 menit via tabel `login_attempts`.
- [ ] Input `<script>alert(1)</script>` atau `onerror=` pada Rich Text Editor otomatis dibersihkan di server oleh DOMPurify.
- [ ] Upload file berbahaya (misal `.php` atau `.exe` yang diubah namanya jadi `.jpg` atau `.pdf`) ditolak oleh validasi *magic bytes*; PDF hingga 10 MB berhasil masuk Vercel Blob via *client upload* + verifikasi server.
- [ ] Penggantian atau penghapusan gambar/PDF di Admin otomatis menghapus file lama dari Vercel Blob.
- [ ] Seluruh halaman publik merender data dinamis dari Neon DB, menampilkan jadwal sholat Parigi/Pangandaran & pengajian rutin, dan tombol `A-`/`A+`/`Reset` bekerja di halaman detail berita.
- [ ] `sitemap.xml`, `robots.txt`, tag Open Graph, dan JSON-LD valid serta tampil pada sumber HTML server.
- [ ] Tampilan responsif rapi di layar HP (375px) maupun Desktop (1280px+), lolos `npm run build` tanpa error TypeScript/ESLint.

---

# ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)

- **Status Arsitektur & Lingkungan Aktif:** Implementasi Lengkap Selesai & Terverifikasi Build (`tsc --noEmit` & `next build` Next.js 16.4.6 Turbopack lulus tanpa error). Stack: Next.js App Router (TypeScript), Tailwind CSS v4, Neon PostgreSQL + Drizzle ORM, Vercel Blob, Vercel Hosting.
- **Skema Kolom Database Terkini:** 16 tabel aktif pada [schema.ts](file:///d:/web%20project/website%20ponpes%20jamanis/src/db/schema.ts) (`users`, `site_settings`, `hero_slides`, `navigation_menus`, `pages`, `institutions`, `posts`, `events`, `routine_schedules`, `asatidz`, `galleries`, `documents`, `audit_logs`, `login_attempts`, `honeypot_logs`, `blocked_ips`) dengan *Safe Migrate & Conditional Seed* pada [seed.ts](file:///d:/web%20project/website%20ponpes%20jamanis/src/db/seed.ts) dan skrip SQL [migration_ponpes_v2.sql](file:///d:/web%20project/website%20ponpes%20jamanis/migration_ponpes_v2.sql).
- **Logika Bisnis & Aturan Berlaku Saat Ini:**
  - **Keamanan & Proxy:** [proxy.ts](file:///d:/web%20project/website%20ponpes%20jamanis/src/proxy.ts) mencatat probing endpoint jebakan Honeypot (`/admin`, `/login`, `/wp-admin`, `/wp-login.php`, `/phpmyadmin`, `/.env`, `/.git`, `/xmlrpc.php`) ke `honeypot_logs` sambil mengembalikan `404 Not Found`, serta memblokir IP permanen (`blocked_ips`, cache TTL 60 detik) dengan `403 Forbidden`. Hanya `/${ADMIN_SECRET_PATH}` yang diarahkan ke `/panel-internal`. Autentikasi menggunakan `bcryptjs` (cost 12), HTTP-Only `SameSite=Strict` JWT cookie, serta rate limiting IP berbasis `login_attempts` (blokir 15 menit setelah 5x gagal).
  - **Sanitasi & Upload:** Konten Visual Block Editor Gutenberg (`GutenbergBlockEditor.tsx`) disanitasi server-side dengan `xss` (aman di Vercel Serverless tanpa `jsdom`), mengizinkan seluruh tag blok Gutenberg aman termasuk `<details>`, `<table>`, `<figure>`, `<video>`, `<audio>`, dan `<iframe>` terverifikasi (YouTube / Google Maps). Simple CSS disanitasi via `sanitizeCustomCss()`. Upload gambar (<=2 MB akhir, dengan modal interaktif *Editor Frame & Crop* di `ImageCropModal.tsx` pada `ImageUploadField.tsx` & `GutenbergBlockEditor.tsx` untuk atur rasio, *drag/pan*, *zoom*, putar 90°, serta tombol *Atur Frame* ulang) & PDF (<=10 MB via client upload + magic bytes `%PDF-`).
  - **Halaman Publik, CMS & Performa:** On-Demand ISR (`revalidateTag` + `revalidatePath("/", "layout")`), `NavigationLoader.tsx` (Top Progress Bar & Favicon Spinner), `loading.tsx`, lazy loading modul Admin via `next/dynamic`, `SmartImage.tsx` (`next/image` AVIF/WebP + `minimumCacheTTL: 86400` + preconnect Vercel Blob + fallback aman `.svg`), kompresi WebP pra-upload di `ImageUploadField.tsx`, tampilan *List-First* ala WordPress + *Bulk Actions* (`PATCH /api/admin/posts` & `PATCH /api/admin/pages`), `HeroSlider.tsx` terhubung ke `hero_slides`, Menu 2-Panel ala *Appearance > Menus*, Simple CSS (dengan sinkronisasi state, preset 1-klik & deteksi typo `teks-align`), Backup/Restore JSON, dan Jadwal Sholat Real-Time Kemenag Kab. Pangandaran 46393.
- **Log Pembaruan Resmi:**
  - *2026-12-02 (v1.0):* Penyusunan Blueprint Awal (`prd.md`).
  - *2026-12-02 (v1.1):* Implementasi penuh seluruh fase awal & verifikasi build produksi Next.js 16.4.6.
  - *2026-12-02 (v1.2):* Migrasi engine sanitasi HTML server-side ke `xss` untuk stabilitas Vercel Serverless & error-handling Vercel Blob.
  - *2026-12-02 (v1.3):* Hero 3-Slide Carousel, judul & ikon kontras tinggi pada seksi 5 Pilar Utama, serta Jadwal Sholat Real-Time Kemenag Kab. Pangandaran 46393.
  - *2026-12-02 (v1.4):* Sticky logout sidebar Admin, grid lembaga 3 kolom, dan animasi hitungan count-up statistik (`StatsCountBand.tsx`).
  - *2026-12-04 (v2.0):* Upgrade menyeluruh CMS Riyadlushorfi: migrasi non-destruktif `hero_slides`, `honeypot_logs`, `blocked_ips`, `custom_css`; Visual Block Editor Gutenberg lengkap di Berita & Halaman Dinamis; Menu 2-Panel ala WordPress; Live Preview Logo & Favicon; modul Hero Slider, Simple CSS, Backup & Restore JSON, Log Honeypot & IP Blocker; `NavigationLoader.tsx` + `loading.tsx`; serta optimasi performa (`next/dynamic` Admin tabs, image lazy-loading, cache `Intl.DateTimeFormat`, dan TTL cache `blocked_ips`).
  - *2026-12-04 (v2.1):* Penyelarasan UI *List-First* ala WordPress + *Bulk Actions* (`PATCH`) untuk Posts & Pages, sinkronisasi `SimpleCssManager` & `SiteSettingsManager` + 1-klik preset CSS, serta peningkatan performa muat gambar dari DB/Vercel Blob via `SmartImage.tsx` (`next/image` AVIF/WebP), `<link rel="preconnect">`, dan kompresi gambar pra-upload di `ImageUploadField.tsx`.
  - *2026-12-04 (v2.2):* Penambahan modal *Editor Frame & Crop Gambar* universal (`ImageCropModal.tsx`) dengan kontrol *drag/pan*, *zoom*, putar 90°, preset rasio cerdas per modul (`Hero 16:7`, `16:9`, `4:3`, `1:1`, `3:4`, `Asli`), dan tombol *Atur Frame* ulang di semua unggahan gambar (`ImageUploadField.tsx` & `GutenbergBlockEditor.tsx`).

