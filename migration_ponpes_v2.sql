-- ==============================================================================
-- MIGRASI NON-DESTRUKTIF NEON POSTGRESQL (v2.0)
-- Portal Resmi & CMS Pondok Pesantren Riyadlushorfi Wal Mantiq
-- Aman dijalankan berulang kali di Neon SQL Editor tanpa menghapus data existing.
-- ==============================================================================

-- 1. Lengkapi kolom baru pada site_settings (untuk Simple CSS & hero_slides_json)
ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS custom_css TEXT NOT NULL DEFAULT '';

ALTER TABLE site_settings
  ADD COLUMN IF NOT EXISTS hero_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Tabel hero_slides untuk Interactive Hero Image Slider Beranda
CREATE TABLE IF NOT EXISTS hero_slides (
  id SERIAL PRIMARY KEY,
  badge_text TEXT NOT NULL DEFAULT 'Babakan Jamanis Parigi',
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  cta1_text TEXT NOT NULL DEFAULT 'Info Pendaftaran Santri Baru',
  cta1_url TEXT NOT NULL DEFAULT '/info-psb',
  cta2_text TEXT NOT NULL DEFAULT 'Jelajahi Jenjang Pendidikan',
  cta2_url TEXT NOT NULL DEFAULT '#lembaga',
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Isi 3 slide awal hanya apabila tabel hero_slides masih kosong
INSERT INTO hero_slides (
  badge_text, title, subtitle, image_url,
  cta1_text, cta1_url, cta2_text, cta2_url, order_index, is_active
)
SELECT * FROM (
  VALUES
    (
      'Babakan Jamanis Parigi',
      'Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak',
      'Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq. Pusat Tafaqquh Fiddin, Ilmu Shorof, Mantiq, dan Pendidikan Formal RA hingga Perguruan Tinggi.',
      '/images/seed/hero-ponpes.svg',
      'Info Pendaftaran Santri Baru',
      '/info-psb',
      'Jelajahi Jenjang Pendidikan',
      '#lembaga',
      1,
      true
    ),
    (
      'Pendidikan Terpadu',
      'Sinergi Kurikulum Madrasah Formal & Pengajian Kitab Kuning',
      'Membina santri unggul dalam ilmu alat Shorof dan Mantiq serta berprestasi di jenjang RA, MI, MTs/SMP, MA, hingga Perguruan Tinggi.',
      '/images/seed/hero-ponpes-2.svg',
      'Lihat Program Pendidikan',
      '#lembaga',
      'Profil Dewan Asatidz',
      '/asatidz',
      2,
      true
    ),
    (
      'PSB 2026 / 2027',
      'Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Telah Dibuka',
      'Mari bergabung bersama keluarga besar Pondok Pesantren Riyadlushorfi Wal Mantiq di lingkungan asri Babakan Jamanis Parigi.',
      '/images/seed/hero-ponpes-3.svg',
      'Panduan Pendaftaran',
      '/info-psb',
      'Unduh Brosur PDF',
      '/unduhan',
      3,
      true
    )
) AS seed_data(
  badge_text, title, subtitle, image_url,
  cta1_text, cta1_url, cta2_text, cta2_url, order_index, is_active
)
WHERE NOT EXISTS (SELECT 1 FROM hero_slides LIMIT 1);

-- 3. Tabel honeypot_logs untuk mencatat percobaan serangan & endpoint jebakan
CREATE TABLE IF NOT EXISTS honeypot_logs (
  id SERIAL PRIMARY KEY,
  ip_address TEXT NOT NULL DEFAULT 'unknown',
  user_agent TEXT NOT NULL DEFAULT '',
  trap_endpoint TEXT NOT NULL,
  attack_type TEXT NOT NULL DEFAULT 'Scanner Probe',
  payload TEXT NOT NULL DEFAULT '',
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel blocked_ips untuk pemblokiran IP permanen oleh Super Admin
CREATE TABLE IF NOT EXISTS blocked_ips (
  id SERIAL PRIMARY KEY,
  ip_address TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL DEFAULT 'Diblokir dari Log Keamanan CMS',
  blocked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

