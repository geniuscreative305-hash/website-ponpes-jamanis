import "./load-env";

import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import { db, neonSql } from "./index";
import {
  users,
  siteSettings,
  heroSlides,
  navigationMenus,
  pages,
  institutions,
  posts,
  events,
  routineSchedules,
  asatidz,
  galleries,
  documents,
} from "./schema";

/**
 * Safe Migrate (Non-Destruktif):
 * Hanya membuat tabel/kolom baru jika belum ada.
 * Dilarang keras melakukan DROP TABLE, TRUNCATE, atau menghapus baris eksisting.
 */
async function safeMigrateSchema() {
  console.log("Menjalankan Safe Migrate skema database Neon PostgreSQL...");

  await neonSql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      site_name TEXT NOT NULL DEFAULT 'Pondok Pesantren Riyadlushorfi Wal Mantiq',
      tagline TEXT NOT NULL DEFAULT 'Babakan Jamanis Parigi',
      tab_title TEXT NOT NULL DEFAULT 'Pondok Pesantren Riyadlushorfi Wal Mantiq | Babakan Jamanis Parigi',
      meta_description TEXT NOT NULL DEFAULT '',
      logo_url TEXT DEFAULT '/images/seed/logo-ponpes.svg',
      favicon_url TEXT DEFAULT '/images/seed/favicon.svg',
      footer_logo_url TEXT DEFAULT '/images/seed/logo-ponpes.svg',
      address TEXT NOT NULL DEFAULT '',
      whatsapp_number TEXT NOT NULL DEFAULT '6281234567890',
      email TEXT NOT NULL DEFAULT 'info@riyadlushorfi.ponpes.id',
      social_links_json JSONB NOT NULL DEFAULT '{}'::jsonb,
      psb_external_url TEXT NOT NULL DEFAULT 'https://psb.riyadlushorfi.ponpes.id',
      announcement_active BOOLEAN NOT NULL DEFAULT true,
      announcement_text TEXT NOT NULL DEFAULT '',
      announcement_link TEXT NOT NULL DEFAULT '/info-psb',
      sambutan_title TEXT NOT NULL DEFAULT 'Sambutan Dewan Pengasuh',
      sambutan_quote TEXT NOT NULL DEFAULT '',
      sambutan_name TEXT NOT NULL DEFAULT '',
      sambutan_role TEXT NOT NULL DEFAULT '',
      sambutan_photo_url TEXT DEFAULT '/images/seed/pengasuh.svg',
      video_profil_url TEXT DEFAULT '',
      stats_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      hero_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    ALTER TABLE site_settings
    ADD COLUMN IF NOT EXISTS hero_slides_json JSONB NOT NULL DEFAULT '[]'::jsonb;
  `;

  await neonSql`
    ALTER TABLE site_settings
    ADD COLUMN IF NOT EXISTS custom_css TEXT NOT NULL DEFAULT '';
  `;

  await neonSql`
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
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS navigation_menus (
      id SERIAL PRIMARY KEY,
      label TEXT NOT NULL,
      url_type TEXT NOT NULL DEFAULT 'internal',
      slug_or_url TEXT NOT NULL,
      parent_id INTEGER REFERENCES navigation_menus(id) ON DELETE CASCADE,
      sort_order INTEGER NOT NULL DEFAULT 0,
      open_new_tab BOOLEAN NOT NULL DEFAULT false,
      is_visible BOOLEAN NOT NULL DEFAULT true
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS pages (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug_url TEXT NOT NULL UNIQUE,
      content_html TEXT NOT NULL,
      hero_image_url TEXT,
      meta_title TEXT,
      meta_description TEXT,
      is_published BOOLEAN NOT NULL DEFAULT true,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS institutions (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      slug_url TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL DEFAULT 'formal',
      short_desc TEXT NOT NULL,
      full_content_html TEXT NOT NULL,
      thumbnail_url TEXT,
      external_psb_url TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS posts (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug_url TEXT NOT NULL UNIQUE,
      excerpt TEXT NOT NULL,
      content_html TEXT NOT NULL,
      thumbnail_url TEXT,
      category TEXT NOT NULL DEFAULT 'Berita',
      author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      meta_title TEXT,
      meta_description TEXT,
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      slug_url TEXT NOT NULL UNIQUE,
      event_date TIMESTAMPTZ NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT true
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS routine_schedules (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      day_of_week TEXT NOT NULL,
      time_range TEXT NOT NULL,
      kitab_or_topic TEXT NOT NULL,
      ustadz_name TEXT NOT NULL,
      location TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT true
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS asatidz (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      slug_url TEXT NOT NULL UNIQUE,
      role_title TEXT NOT NULL,
      group_type TEXT NOT NULL DEFAULT 'asatidz',
      birth_place TEXT NOT NULL DEFAULT '',
      birth_date TEXT NOT NULL DEFAULT '',
      subjects_taught JSONB NOT NULL DEFAULT '[]'::jsonb,
      biography_html TEXT NOT NULL DEFAULT '',
      photo_url TEXT,
      is_active BOOLEAN NOT NULL DEFAULT true,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS galleries (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Kegiatan Santri',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS documents (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Umum',
      description TEXT NOT NULL DEFAULT '',
      file_url TEXT NOT NULL,
      file_size_kb INTEGER NOT NULL DEFAULT 0,
      is_published BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      target_table TEXT NOT NULL,
      target_id TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      ip_address TEXT NOT NULL DEFAULT 'unknown',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id SERIAL PRIMARY KEY,
      ip_address TEXT NOT NULL UNIQUE,
      failed_count INTEGER NOT NULL DEFAULT 0,
      locked_until TIMESTAMPTZ,
      last_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  await neonSql`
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
  `;

  await neonSql`
    CREATE TABLE IF NOT EXISTS blocked_ips (
      id SERIAL PRIMARY KEY,
      ip_address TEXT NOT NULL UNIQUE,
      reason TEXT NOT NULL DEFAULT 'Diblokir dari Log Keamanan CMS',
      blocked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  console.log("Safe Migrate struktur tabel selesai.");
}

async function seedIfEmpty() {
  // 1. Users (Super Admin awal)
  const [{ value: userCount }] = await db.select({ value: count() }).from(users);
  let adminId: number | null = null;

  if (userCount === 0) {
    const adminUsername = process.env.INITIAL_ADMIN_USER || "superadmin";
    const adminPass = process.env.INITIAL_ADMIN_PASS || "Riyadlushorfi!2026";
    const adminName = process.env.INITIAL_ADMIN_NAME || "Pengelola Utama Pesantren";
    const passwordHash = await bcrypt.hash(adminPass, 12);

    const [created] = await db
      .insert(users)
      .values({
        name: adminName,
        username: adminUsername,
        passwordHash,
        role: "super_admin",
        isActive: true,
      })
      .returning({ id: users.id });

    adminId = created.id;
    console.log(`Super Admin awal dibuat dengan username: ${adminUsername}`);
  } else {
    const existing = await db.select({ id: users.id }).from(users).limit(1);
    adminId = existing[0]?.id ?? null;
  }

  // 2. Site Settings
  const [{ value: settingsCount }] = await db.select({ value: count() }).from(siteSettings);
  if (settingsCount === 0) {
    await db.insert(siteSettings).values({
      siteName: "Pondok Pesantren Riyadlushorfi Wal Mantiq",
      tagline: "Babakan Jamanis Parigi",
      tabTitle: "Pondok Pesantren Riyadlushorfi Wal Mantiq | Babakan Jamanis Parigi",
      metaDescription:
        "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi. Mengintegrasikan kajian kitab salaf Shorof & Mantiq dengan pendidikan formal RA, MI, MTs, MA, hingga Perguruan Tinggi.",
      logoUrl: "/images/seed/logo-ponpes.svg",
      faviconUrl: "/images/seed/favicon.svg",
      footerLogoUrl: "/images/seed/logo-ponpes.svg",
      address:
        "Dusun Babakan Jamanis, Desa Karangjaladri, Kec. Parigi, Kab. Pangandaran, Jawa Barat 46393",
      whatsappNumber: "6281234567890",
      email: "sekretariat@riyadlushorfi.ponpes.id",
      socialLinksJson: {
        instagram: "https://instagram.com",
        youtube: "https://youtube.com",
        facebook: "https://facebook.com",
        tiktok: "https://tiktok.com",
      },
      psbExternalUrl: "https://psb.riyadlushorfi.ponpes.id",
      announcementActive: true,
      announcementText:
        "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Gelombang I Telah Dibuka — Daftar Sekarang!",
      announcementLink: "/info-psb",
      sambutanTitle: "Sambutan Dewan Pengasuh",
      sambutanQuote:
        "Pondok Pesantren Riyadlushorfi Wal Mantiq hadir menjaga tradisi keilmuan salaf yang kokoh dalam ilmu alat Shorof dan Mantiq, sekaligus membekali santri dengan kompetensi pendidikan formal dari RA hingga Perguruan Tinggi agar siap berkhidmat untuk umat dan bangsa.",
      sambutanName: "KH. Ahmad Syaefullah, M.Ag.",
      sambutanRole: "Pengasuh Pondok Pesantren Riyadlushorfi Wal Mantiq",
      sambutanPhotoUrl: "/images/seed/pengasuh.svg",
      videoProfilUrl: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
      statsJson: [
        { value: "1.250+", label: "Santri Aktif" },
        { value: "48+", label: "Dewan Asatidz" },
        { value: "7", label: "Lembaga & Takhassus" },
        { value: "35+", label: "Tahun Pengabdian" },
      ],
    });
    console.log("Site settings awal berhasil ditambahkan.");
  }

  // 2b. Hero Slides (hanya jika kosong)
  const [{ value: heroCount }] = await db.select({ value: count() }).from(heroSlides);
  if (heroCount === 0) {
    await db.insert(heroSlides).values([
      {
        badgeText: "Babakan Jamanis Parigi",
        title: "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak",
        subtitle:
          "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq. Pusat Tafaqquh Fiddin, Ilmu Shorof, Mantiq, dan Pendidikan Formal RA hingga Perguruan Tinggi.",
        imageUrl: "/images/seed/hero-ponpes.svg",
        cta1Text: "Info Pendaftaran Santri Baru",
        cta1Url: "/info-psb",
        cta2Text: "Jelajahi Jenjang Pendidikan",
        cta2Url: "#lembaga",
        orderIndex: 1,
        isActive: true,
      },
      {
        badgeText: "Pendidikan Terpadu",
        title: "Sinergi Kurikulum Madrasah Formal & Pengajian Kitab Kuning",
        subtitle:
          "Membina santri unggul dalam ilmu alat Shorof dan Mantiq serta berprestasi di jenjang RA, MI, MTs/SMP, MA, hingga Perguruan Tinggi.",
        imageUrl: "/images/seed/hero-ponpes-2.svg",
        cta1Text: "Lihat Program Pendidikan",
        cta1Url: "#lembaga",
        cta2Text: "Profil Dewan Asatidz",
        cta2Url: "/asatidz",
        orderIndex: 2,
        isActive: true,
      },
      {
        badgeText: "PSB 2026 / 2027",
        title: "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Telah Dibuka",
        subtitle:
          "Mari bergabung bersama keluarga besar Pondok Pesantren Riyadlushorfi Wal Mantiq di lingkungan asri Babakan Jamanis Parigi.",
        imageUrl: "/images/seed/hero-ponpes-3.svg",
        cta1Text: "Panduan Pendaftaran",
        cta1Url: "/info-psb",
        cta2Text: "Unduh Brosur PDF",
        cta2Url: "/unduhan",
        orderIndex: 3,
        isActive: true,
      },
    ]);
    console.log("Hero slides awal berhasil ditambahkan.");
  }

  // 3. Navigation Menus (Parent-Child)
  const [{ value: menuCount }] = await db.select({ value: count() }).from(navigationMenus);
  if (menuCount === 0) {
    await db.insert(navigationMenus).values({
      label: "Beranda",
      urlType: "internal",
      slugOrUrl: "/",
      sortOrder: 1,
      openNewTab: false,
      isVisible: true,
    });

    const [profilParent] = await db
      .insert(navigationMenus)
      .values({
        label: "Profil",
        urlType: "internal",
        slugOrUrl: "/profil/sejarah",
        sortOrder: 2,
        openNewTab: false,
        isVisible: true,
      })
      .returning();

    await db.insert(navigationMenus).values([
      {
        label: "Sejarah Pesantren",
        urlType: "internal",
        slugOrUrl: "/profil/sejarah",
        parentId: profilParent.id,
        sortOrder: 1,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Visi & Misi",
        urlType: "internal",
        slugOrUrl: "/profil/visi-misi",
        parentId: profilParent.id,
        sortOrder: 2,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Fasilitas Pondok",
        urlType: "internal",
        slugOrUrl: "/fasilitas",
        parentId: profilParent.id,
        sortOrder: 3,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Dewan Pengasuh & Asatidz",
        urlType: "internal",
        slugOrUrl: "/asatidz",
        parentId: profilParent.id,
        sortOrder: 4,
        openNewTab: false,
        isVisible: true,
      },
    ]);

    const [pendidikanParent] = await db
      .insert(navigationMenus)
      .values({
        label: "Pendidikan",
        urlType: "internal",
        slugOrUrl: "/pendidikan/mts-riyadlushorfi",
        sortOrder: 3,
        openNewTab: false,
        isVisible: true,
      })
      .returning();

    await db.insert(navigationMenus).values([
      {
        label: "Raudhatul Athfal (RA)",
        urlType: "internal",
        slugOrUrl: "/pendidikan/ra-riyadlushorfi",
        parentId: pendidikanParent.id,
        sortOrder: 1,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Madrasah Ibtidaiyah (MI)",
        urlType: "internal",
        slugOrUrl: "/pendidikan/mi-riyadlushorfi",
        parentId: pendidikanParent.id,
        sortOrder: 2,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "MTs / SMP",
        urlType: "internal",
        slugOrUrl: "/pendidikan/mts-riyadlushorfi",
        parentId: pendidikanParent.id,
        sortOrder: 3,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Madrasah Aliyah (MA)",
        urlType: "internal",
        slugOrUrl: "/pendidikan/ma-riyadlushorfi",
        parentId: pendidikanParent.id,
        sortOrder: 4,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Perguruan Tinggi",
        urlType: "internal",
        slugOrUrl: "/pendidikan/perguruan-tinggi-riyadlushorfi",
        parentId: pendidikanParent.id,
        sortOrder: 5,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Takhassus Shorof & Mantiq",
        urlType: "internal",
        slugOrUrl: "/pendidikan/takhassus-shorof-mantiq",
        parentId: pendidikanParent.id,
        sortOrder: 6,
        openNewTab: false,
        isVisible: true,
      },
    ]);

    const [informasiParent] = await db
      .insert(navigationMenus)
      .values({
        label: "Informasi",
        urlType: "internal",
        slugOrUrl: "/berita",
        sortOrder: 4,
        openNewTab: false,
        isVisible: true,
      })
      .returning();

    await db.insert(navigationMenus).values([
      {
        label: "Berita & Artikel",
        urlType: "internal",
        slugOrUrl: "/berita",
        parentId: informasiParent.id,
        sortOrder: 1,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Agenda & Pengajian Rutin",
        urlType: "internal",
        slugOrUrl: "/agenda",
        parentId: informasiParent.id,
        sortOrder: 2,
        openNewTab: false,
        isVisible: true,
      },
      {
        label: "Pusat Unduhan PDF",
        urlType: "internal",
        slugOrUrl: "/unduhan",
        parentId: informasiParent.id,
        sortOrder: 3,
        openNewTab: false,
        isVisible: true,
      },
    ]);

    await db.insert(navigationMenus).values({
      label: "Info PSB",
      urlType: "internal",
      slugOrUrl: "/info-psb",
      sortOrder: 5,
      openNewTab: false,
      isVisible: true,
    });

    console.log("Menu navigasi awal berhasil ditambahkan.");
  }

  // 4. Dynamic Pages
  const [{ value: pageCount }] = await db.select({ value: count() }).from(pages);
  if (pageCount === 0) {
    await db.insert(pages).values([
      {
        title: "Sejarah Pondok Pesantren Riyadlushorfi Wal Mantiq",
        slugUrl: "profil/sejarah",
        heroImageUrl: "/images/seed/hero-ponpes.svg",
        metaTitle: "Sejarah Pesantren | Pondok Pesantren Riyadlushorfi Wal Mantiq",
        metaDescription:
          "Menelusuri sejarah berdirinya Pondok Pesantren Riyadlushorfi Wal Mantiq di Babakan Jamanis Parigi, Pangandaran.",
        isPublished: true,
        contentHtml: `
          <h2>Awal Perintisan di Babakan Jamanis</h2>
          <p>Pondok Pesantren Riyadlushorfi Wal Mantiq berdiri di kawasan Babakan Jamanis, Kecamatan Parigi, Kabupaten Pangandaran sebagai pusat pembinaan akhlak dan pendalaman ilmu alat keislaman klasik. Sejak awal berdirinya, pesantren ini menaruh perhatian khusus pada penguasaan <strong>Ilmu Shorof</strong> sebagai kunci morfologi bahasa Arab dan <strong>Ilmu Mantiq</strong> sebagai kerangka logika berpikir jernih dalam memahami khazanah kitab kuning.</p>
          <h2>Sinergi Salafiyah dan Pendidikan Formal</h2>
          <p>Seiring kebutuhan umat dan kepercayaan masyarakat Jawa Barat selatan serta berbagai daerah di Nusantara, pesantren mengembangkan lembaga pendidikan formal terpadu mulai dari jenjang Raudhatul Athfal (RA), Madrasah Ibtidaiyah (MI), Madrasah Tsanawiyah (MTs), Madrasah Aliyah (MA), hingga Perguruan Tinggi tanpa menanggalkan ruh kepesantrenan.</p>
          <blockquote>"Al-Muhafazhatu 'alal qadimis shalih wal akhdzu bil jadidil ashlah — menjaga tradisi keilmuan salaf yang baik serta mengambil pembaruan modern yang lebih maslahat."</blockquote>
        `,
      },
      {
        title: "Visi, Misi & Panca Jiwa Pesantren",
        slugUrl: "profil/visi-misi",
        heroImageUrl: "/images/seed/hero-ponpes.svg",
        metaTitle: "Visi & Misi | Pondok Pesantren Riyadlushorfi Wal Mantiq",
        metaDescription:
          "Visi dan misi pendidikan Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi.",
        isPublished: true,
        contentHtml: `
          <h2>Visi Pesantren</h2>
          <p>Terwujudnya generasi <em>Tafaqquh Fiddin</em> yang berakhlakul karimah, fasih membaca dan menganalisis khazanah kitab salaf melalui penguasaan Shorof dan Mantiq, serta unggul dalam penguasaan ilmu pengetahuan dan teknologi modern.</p>
          <h2>Misi Utama</h2>
          <ul>
            <li>Menyelenggarakan pengajian kitab kuning berjenjang dengan metode sorogan, bandongan, dan musyawarah (bahtsul masail).</li>
            <li>Menyelenggarakan pendidikan formal berkualitas dari jenjang RA, MI, MTs/SMP, MA, hingga Perguruan Tinggi.</li>
            <li>Membentuk karakter santri yang mandiri, disiplin, berwawasan kebangsaan, dan berkhidmat bagi kemaslahatan masyarakat.</li>
            <li>Mengoptimalkan pembinaan tahfidz Al-Qur'an, literasi digital, dan kepemimpinan santri.</li>
          </ul>
        `,
      },
      {
        title: "Fasilitas & Sarana Pendidikan",
        slugUrl: "fasilitas",
        heroImageUrl: "/images/seed/hero-ponpes.svg",
        metaTitle: "Fasilitas Pondok | Pondok Pesantren Riyadlushorfi Wal Mantiq",
        metaDescription:
          "Sarana prasarana asrama, masjid jami, perpustakaan kitab kuning, laboratorium, dan ruang kelas di Ponpes Riyadlushorfi Wal Mantiq.",
        isPublished: true,
        contentHtml: `
          <h2>Sarana Ibadah & Kepesantrenan</h2>
          <p>Lingkungan pesantren dilengkapi Masjid Jami' Riyadlushorfi berkapasitas ribuan jamaah, aula majelis ta'lim untuk pengajian bandongan kitab kuning, serta asrama putra dan putri yang terpisah, bersih, dan terawasi musyrif/musyrifah 24 jam.</p>
          <h2>Sarana Akademik & Penunjang</h2>
          <ul>
            <li>Gedung kelas representatif untuk jenjang RA hingga Perguruan Tinggi.</li>
            <li>Perpustakaan turats klasik dan literatur akademik modern.</li>
            <li>Laboratorium komputer dan bahasa Arab/Inggris.</li>
            <li>Unit Kesehatan Pesantren (Poskestren) dan koperasi santri.</li>
          </ul>
        `,
      },
    ]);
    console.log("Halaman dinamis awal berhasil ditambahkan.");
  }

  // 5. Institutions (RA, MI, MTs/SMP, MA, Perguruan Tinggi, Takhassus)
  const [{ value: instCount }] = await db.select({ value: count() }).from(institutions);
  if (instCount === 0) {
    await db.insert(institutions).values([
      {
        name: "Raudhatul Athfal (RA) Riyadlushorfi",
        slugUrl: "ra-riyadlushorfi",
        category: "formal",
        shortDesc: "Pendidikan anak usia dini berbasis akhlak mulia, pengenalan huruf hijaiyah, dan pembiasaan ibadah ceria.",
        thumbnailUrl: "/images/seed/lembaga-ra.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 1,
        isActive: true,
        fullContentHtml: `
          <h2>Profil Singkat RA Riyadlushorfi</h2>
          <p>Raudhatul Athfal (RA) Riyadlushorfi melayani pendidikan anak usia dini dengan pendekatan bermain sambil belajar yang menanamkan cinta Al-Qur'an, hafalan doa harian, adab Islami, serta kesiapan literasi dasar sebelum memasuki Madrasah Ibtidaiyah.</p>
          <h3>Program Unggulan</h3>
          <ul>
            <li>Pembiasaan hafalan surat pendek juz 'amma dan hadits pilihan.</li>
            <li>Pengenalan baca tulis Al-Qur'an metode Iqro/Yanbu'a.</li>
            <li>Stimulasi motorik, kreativitas seni Islami, dan kemandirian anak.</li>
          </ul>
        `,
      },
      {
        name: "Madrasah Ibtidaiyah (MI) Babakan Jamanis",
        slugUrl: "mi-riyadlushorfi",
        category: "formal",
        shortDesc: "Sekolah dasar Islam terpadu yang memadukan kurikulum nasional dengan dasar-dasar baca kitab dan tahfidz.",
        thumbnailUrl: "/images/seed/lembaga-mi.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 2,
        isActive: true,
        fullContentHtml: `
          <h2>Profil Madrasah Ibtidaiyah</h2>
          <p>MI Babakan Jamanis membina siswa usia sekolah dasar dengan penguatan literasi sains, matematika, dan karakter religius pesantren melalui program pembiasaan sholat berjamaah serta kajian kitab dasar.</p>
          <h3>Kurikulum & Muatan Lokal</h3>
          <ul>
            <li>Kurikulum Merdeka Kementerian Agama Republik Indonesia.</li>
            <li>Pembelajaran Bahasa Arab dasar, Aqidatul Awam, dan Safinatun Najah.</li>
            <li>Ekstrakurikuler pramuka, kaligrafi, dan qiro'ah.</li>
          </ul>
        `,
      },
      {
        name: "MTs / SMP Riyadlushorfi Wal Mantiq",
        slugUrl: "mts-riyadlushorfi",
        category: "formal",
        shortDesc: "Jenjang menengah pertama dengan integrasi kurikulum madrasah dan pembekalan intensif Ilmu Shorof serta Nahwu.",
        thumbnailUrl: "/images/seed/lembaga-mts.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 3,
        isActive: true,
        fullContentHtml: `
          <h2>Profil MTs / SMP Riyadlushorfi Wal Mantiq</h2>
          <p>Pada jenjang menengah pertama, santri dibiasakan hidup mandiri di asrama sambil menempuh pendidikan formal MTs dan mengikuti program wajib penguasaan dasar tashrif istilahi-lughawi (Ilmu Shorof) serta Jurumiyah.</p>
          <h3>Keunggulan Akademik</h3>
          <ul>
            <li>Bimbingan intensif membaca kitab kuning gundul sejak kelas VII.</li>
            <li>Pengembangan bakat olimpiade sains, bahasa Arab, dan pidato 3 bahasa.</li>
            <li>Pendampingan ibadah harian dan tahfidz Al-Qur'an terukur.</li>
          </ul>
        `,
      },
      {
        name: "Madrasah Aliyah (MA) Riyadlushorfi Wal Mantiq",
        slugUrl: "ma-riyadlushorfi",
        category: "formal",
        shortDesc: "Jenjang menengah atas peminatan Keagamaan & IPA/IPS dengan pendalaman Ilmu Mantiq, Balaghah, dan Ushul Fiqh.",
        thumbnailUrl: "/images/seed/lembaga-ma.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 4,
        isActive: true,
        fullContentHtml: `
          <h2>Profil Madrasah Aliyah (MA)</h2>
          <p>Madrasah Aliyah Riyadlushorfi Wal Mantiq mempersiapkan santri tingkat atas untuk menjadi kader ulama-intelektual yang siap melanjutkan ke perguruan tinggi terbaik di dalam maupun luar negeri (Al-Azhar Mesir, PTKIN, dan PTN).</p>
          <h3>Fokus Keilmuan</h3>
          <ul>
            <li>Kajian lanjutan Alfiyah Ibnu Malik, Sullamul Munawroq (Mantiq), dan Fathul Mu'in.</li>
            <li>Klinik riset karya tulis ilmiah dan bahtsul masail santri.</li>
            <li>Persiapan masuk perguruan tinggi negeri dan timur tengah.</li>
          </ul>
        `,
      },
      {
        name: "Perguruan Tinggi Riyadlushorfi",
        slugUrl: "perguruan-tinggi-riyadlushorfi",
        category: "formal",
        shortDesc: "Pendidikan tinggi keagamaan Islam yang mencetak sarjana pendidik, dai, dan peneliti berbasis tradisi pesantren.",
        thumbnailUrl: "/images/seed/lembaga-pt.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 5,
        isActive: true,
        fullContentHtml: `
          <h2>Profil Perguruan Tinggi Pesantren</h2>
          <p>Menyelenggarakan pendidikan sarjana yang memadukan kedalaman analisis kitab turats dengan metodologi penelitian ilmiah kontemporer, pengabdian masyarakat, dan manajemen lembaga pendidikan Islam.</p>
          <h3>Peluang Mahasiswa Santri</h3>
          <ul>
            <li>Jadwal kuliah terintegrasi dengan jadwal pengajian kitab tingkat tinggi di pondok.</li>
            <li>Kesempatan mengabdi sebagai asisten pengajar (mu'allim) di lingkungan pesantren.</li>
            <li>Praktik pengalaman lapangan dan KKN berbasis pemberdayaan masjid & masyarakat.</li>
          </ul>
        `,
      },
      {
        name: "Takhassus Ilmu Shorof & Mantiq",
        slugUrl: "takhassus-shorof-mantiq",
        category: "kepesantrenan",
        shortDesc: "Program khas kepesantrenan untuk menguasai kaidah Shorof (Kailani/Maqsud) dan logika Mantiq (Sullamul Munawroq).",
        thumbnailUrl: "/images/seed/lembaga-takhassus.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 6,
        isActive: true,
        fullContentHtml: `
          <h2>Program Unggulan Khas Pesantren</h2>
          <p>Sesuai nama besar <strong>Riyadlushorfi Wal Mantiq</strong>, program takhassus ini menjadi ciri khas utama pesantren dalam melatih ketajaman nalar santri membaca struktur kalimat Arab dan menganalisis dalil fiqih-aqidah secara logis dan sistematis.</p>
          <h3>Kitab Kajian Utama</h3>
          <ul>
            <li>Amtsilatut Tashrifiyyah, Matan Bina, dan Syarah Kailani.</li>
            <li>Matan Sullamul Munawroq dan Idhahul Mubham dalam Ilmu Mantiq.</li>
            <li>Praktik sorogan kitab Fathul Qorib dan Tafsir Jalalain setiap malam.</li>
          </ul>
        `,
      },
      {
        name: "Tahfidzul Qur'an & Qiro'atul Kutub",
        slugUrl: "tahfidz-qiroatul-kutub",
        category: "kepesantrenan",
        shortDesc: "Pembinaan hafalan Al-Qur'an bersanad yang disinergikan dengan kelancaran membaca kitab kuning klasik.",
        thumbnailUrl: "/images/seed/lembaga-tahfidz.svg",
        externalPsbUrl: "https://psb.riyadlushorfi.ponpes.id",
        sortOrder: 7,
        isActive: true,
        fullContentHtml: `
          <h2>Program Tahfidz & Qiro'atul Kutub</h2>
          <p>Dirancang bagi santri yang ingin menghafal Al-Qur'an 30 juz dengan mutqin tanpa tertinggal dari pemahaman ilmu fiqih, aqidah, dan tasawuf melalui kajian kitab kuning harian.</p>
          <h3>Sistem Pembinaan</h3>
          <ul>
            <li>Setoran ziyadah ba'da Subuh dan muraja'ah terstruktur ba'da Ashar.</li>
            <li>Tasmi' berkala per 5 juz bersama dewan asatidz huffadz.</li>
          </ul>
        `,
      },
    ]);
    console.log("Data lembaga pendidikan & takhassus awal berhasil ditambahkan.");
  }

  // 6. Asatidz (Dewan Pengasuh & Asatidz)
  const [{ value: asatidzCount }] = await db.select({ value: count() }).from(asatidz);
  if (asatidzCount === 0) {
    await db.insert(asatidz).values([
      {
        fullName: "KH. Ahmad Syaefullah, M.Ag.",
        slugUrl: "kh-ahmad-syaefullah",
        roleTitle: "Pengasuh Utama Pondok Pesantren",
        groupType: "pengasuh",
        birthPlace: "Ciamis",
        birthDate: "1968-05-14",
        subjectsTaught: ["Ilmu Mantiq (Sullamul Munawroq)", "Tafsir Jalalain", "Ushul Fiqh"],
        biographyHtml:
          "<p>Beliau menempuh pendidikan pesantren salaf selama belasan tahun di Jawa Barat dan Jawa Tengah sebelum merintis serta mengembangkan Pondok Pesantren Riyadlushorfi Wal Mantiq di Babakan Jamanis Parigi.</p><p>Fokus dakwah dan pengajaran beliau adalah memasyarakatkan kembali kecintaan terhadap ilmu alat Shorof dan Mantiq agar generasi muda memahami agama secara utuh dan berimbang.</p>",
        photoUrl: "/images/seed/pengasuh.svg",
        isActive: true,
        sortOrder: 1,
      },
      {
        fullName: "Nyai Hj. Siti Aminah Marfu'ah, S.Pd.I.",
        slugUrl: "nyai-hj-siti-aminah",
        roleTitle: "Pengasuh Asrama Putri & Majelis Ta'lim",
        groupType: "pengasuh",
        birthPlace: "Tasikmalaya",
        birthDate: "1973-09-21",
        subjectsTaught: ["Fiqih Wanita", "Ta'limul Muta'allim", "Tahsin Al-Qur'an"],
        biographyHtml:
          "<p>Mengasuh pembinaan akhlak dan keilmuan santriwati serta memimpin majelis ta'lim ibu-ibu masyarakat sekitar Babakan Jamanis Parigi.</p>",
        photoUrl: "/images/seed/ustadzah.svg",
        isActive: true,
        sortOrder: 2,
      },
      {
        fullName: "Ust. H. Muhammad Ridwan Fauzi, Lc.",
        slugUrl: "ust-muhammad-ridwan-fauzi",
        roleTitle: "Mudir Takhassus Kitab & Ketua Bahtsul Masail",
        groupType: "asatidz",
        birthPlace: "Pangandaran",
        birthDate: "1986-03-10",
        subjectsTaught: ["Ilmu Shorof (Kailani)", "Alfiyah Ibnu Malik", "Fathul Mu'in"],
        biographyHtml:
          "<p>Alumni pesantren salaf dan Universitas Al-Azhar Kairo yang kini mengoordinir kurikulum madrasah diniyah takmiliyah serta forum bahtsul masail santri.</p>",
        photoUrl: "/images/seed/ustadz-1.svg",
        isActive: true,
        sortOrder: 3,
      },
      {
        fullName: "Ust. Cepi Abdul Mughni, M.Pd.",
        slugUrl: "ust-cepi-abdul-mughni",
        roleTitle: "Kepala Madrasah Aliyah & Pengampu Mantiq",
        groupType: "asatidz",
        birthPlace: "Garut",
        birthDate: "1989-11-04",
        subjectsTaught: ["Ilmu Mantiq Dasar", "Nahwu Wadhih", "Balaghah"],
        biographyHtml:
          "<p>Aktif membimbing integrasi pembelajaran ilmu logika Mantiq klasik dengan kemampuan literasi akademik tingkat Aliyah.</p>",
        photoUrl: "/images/seed/ustadz-2.svg",
        isActive: true,
        sortOrder: 4,
      },
      {
        fullName: "Ust. Zainal Abidin Al-Hafidz",
        slugUrl: "ust-zainal-abidin",
        roleTitle: "Koordinator Tahfidzul Qur'an",
        groupType: "asatidz",
        birthPlace: "Cirebon",
        birthDate: "1992-07-18",
        subjectsTaught: ["Tahfidz 30 Juz", "Ilmu Tajwid", "Qiro'ah Sab'ah"],
        biographyHtml:
          "<p>Penghafal Al-Qur'an bersanad yang membimbing halaqah tahfidz pagi dan sore di Masjid Jami' Pondok Pesantren Riyadlushorfi Wal Mantiq.</p>",
        photoUrl: "/images/seed/ustadz-1.svg",
        isActive: true,
        sortOrder: 5,
      },
      {
        fullName: "Ustadzah Nurul Hidayati, S.Ag.",
        slugUrl: "ustadzah-nurul-hidayati",
        roleTitle: "Pembina Diniyah Putri & Bahasa Arab",
        groupType: "asatidz",
        birthPlace: "Banjar",
        birthDate: "1994-01-27",
        subjectsTaught: ["Amtsilatut Tashrifiyyah", "Safinatun Najah", "Muhadatsah"],
        biographyHtml:
          "<p>Mengampu kelas awal Shorof serta membimbing kegiatan pidato bahasa Arab santriwati.</p>",
        photoUrl: "/images/seed/ustadzah.svg",
        isActive: true,
        sortOrder: 6,
      },
    ]);
    console.log("Data Dewan Pengasuh & Asatidz awal berhasil ditambahkan.");
  }

  // 7. Posts (Berita & Artikel)
  const [{ value: postCount }] = await db.select({ value: count() }).from(posts);
  if (postCount === 0) {
    await db.insert(posts).values([
      {
        title: "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Resmi Dibuka",
        slugUrl: "penerimaan-santri-baru-2026-2027-resmi-dibuka",
        excerpt:
          "Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi resmi membuka pendaftaran Gelombang I untuk jenjang RA, MI, MTs, MA, hingga Perguruan Tinggi dan Takhassus.",
        thumbnailUrl: "/images/seed/berita-psb.svg",
        category: "Pengumuman",
        authorId: adminId,
        status: "published",
        metaTitle: "PSB 2026/2027 Ponpes Riyadlushorfi Wal Mantiq Dibuka",
        metaDescription:
          "Informasi jadwal pendaftaran santri baru Gelombang I Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi.",
        publishedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        contentHtml: `
          <p><em>Babakan Jamanis, Parigi</em> — Panitia Penerimaan Santri Baru (PSB) Pondok Pesantren Riyadlushorfi Wal Mantiq secara resmi mengumumkan dibukanya pendaftaran santri baru untuk Tahun Ajaran 2026/2027.</p>
          <h2>Jenjang Pendidikan yang Dibuka</h2>
          <p>Calon santri dan wali santri dapat memilih jenjang pendidikan formal sekaligus mondok di asrama pesantren, meliputi Raudhatul Athfal (RA), Madrasah Ibtidaiyah (MI), MTs/SMP, Madrasah Aliyah (MA), serta Perguruan Tinggi dan Program Takhassus Kitab Kuning.</p>
          <h2>Alur Pendaftaran Mudah</h2>
          <p>Orang tua dapat mempelajari alur lengkap, mengunduh brosur resmi di halaman Unduhan, serta melakukan pengisian formulir secara daring melalui portal PSB resmi pesantren.</p>
        `,
      },
      {
        title: "Santri MTs & MA Riyadlushorfi Raih Juara Musabaqah Qira'atil Kutub Tingkat Kabupaten",
        slugUrl: "santri-raih-juara-musabaqah-qiraatil-kutub",
        excerpt:
          "Berkat pembiasaan kajian Shorof dan Mantiq harian, delegasi santri berhasil membawa pulang predikat juara pada cabang Nahwu-Shorof dan Fiqih.",
        thumbnailUrl: "/images/seed/berita-prestasi.svg",
        category: "Prestasi",
        authorId: adminId,
        status: "published",
        metaTitle: "Prestasi Juara MQK Santri Ponpes Riyadlushorfi Wal Mantiq",
        metaDescription:
          "Kabar membanggakan delegasi santri Pondok Pesantren Riyadlushorfi Wal Mantiq pada ajang Musabaqah Qira'atil Kutub.",
        publishedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        contentHtml: `
          <p>Alhamdulillah, kafilah santri Pondok Pesantren Riyadlushorfi Wal Mantiq kembali menorehkan prestasi membanggakan pada ajang Musabaqah Qira'atil Kutub (MQK) tingkat Kabupaten Pangandaran.</p>
          <p>Dewan juri mengapresiasi ketepatan kaidah i'rob serta ketajaman argumentasi para santri dalam menjawab pertanyaan seputar kitab <em>Fathul Qorib</em> dan <em>Sullamul Munawroq</em>.</p>
        `,
      },
      {
        title: "Mengenal Metode Pembelajaran Ilmu Shorof dan Mantiq bagi Santri Pemula",
        slugUrl: "metode-pembelajaran-shorof-dan-mantiq-santri-pemula",
        excerpt:
          "Bagaimana pesantren menyederhanakan kaidah perubahan kata Arab (Shorof) dan kaidah logika berpikir (Mantiq) agar mudah dicerna oleh santri baru.",
        thumbnailUrl: "/images/seed/berita-kajian.svg",
        category: "Kajian",
        authorId: adminId,
        status: "published",
        metaTitle: "Metode Pembelajaran Shorof & Mantiq untuk Pemula",
        metaDescription:
          "Pendekatan terstruktur belajar Ilmu Shorof dan Mantiq di Pondok Pesantren Riyadlushorfi Wal Mantiq.",
        publishedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        contentHtml: `
          <p>Banyak calon santri mengira mempelajari kitab kuning tanpa harakat membutuhkan waktu bertahun-tahun sebelum bisa memahaminya. Di Pondok Pesantren Riyadlushorfi Wal Mantiq, pembelajaran dimulai dari pemetaan pola kata dasar dalam <strong>Ilmu Shorof</strong> menggunakan metode nadzom dan latihan tashrif berkelompok.</p>
          <p>Selanjutnya di jenjang menengah hingga atas, santri dikenalkan pada <strong>Ilmu Mantiq</strong> untuk melatih ketepatan menarik kesimpulan (istidlal) dan menghindari kesesatan berpikir saat membahas persoalan keagamaan maupun sosial kemasyarakatan.</p>
        `,
      },
      {
        title: "Peringatan Maulid Nabi & Haul Masayikh Babakan Jamanis Berlangsung Khidmat",
        slugUrl: "peringatan-maulid-nabi-dan-haul-masayikh",
        excerpt:
          "Ribuan jamaah, wali santri, alumni, dan tokoh masyarakat menghadiri majelis dzikir serta pengajian akbar di halaman Masjid Jami' pesantren.",
        thumbnailUrl: "/images/seed/berita-acara.svg",
        category: "Berita",
        authorId: adminId,
        status: "published",
        metaTitle: "Haul Masayikh & Maulid Nabi di Ponpes Riyadlushorfi Wal Mantiq",
        metaDescription:
          "Dokumentasi kegiatan silaturahmi alumni, wali santri, dan haul masayikh di Babakan Jamanis Parigi.",
        publishedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        contentHtml: `
          <p>Suasana penuh kekhidmatan menyelimuti kompleks Pondok Pesantren Riyadlushorfi Wal Mantiq saat digelarnya peringatan Maulid Nabi Muhammad SAW dirangkaikan dengan Haul para Masayikh dan muassis pesantren.</p>
          <p>Acara diawali dengan khataman Al-Qur'an 30 juz oleh santri tahfidz, pembacaan shalawat bersama, dan tausiyah kebangsaan serta keumatan.</p>
        `,
      },
    ]);
    console.log("Berita perdana awal berhasil ditambahkan.");
  }

  // 8. Events (Agenda Mendatang)
  const [{ value: eventCount }] = await db.select({ value: count() }).from(events);
  if (eventCount === 0) {
    const now = Date.now();
    await db.insert(events).values([
      {
        title: "Pembukaan Pengajian Kitab Kuning Pasaran Ramadhan & Liburan",
        slugUrl: "pembukaan-pengajian-pasaran",
        eventDate: new Date(now + 10 * 24 * 60 * 60 * 1000),
        location: "Masjid Jami' Riyadlushorfi",
        description:
          "Kajian kilatan kitab Sullamul Munawroq dan Kifayatul Akhyar terbuka bagi santri mukim dan alumni.",
        isPublished: true,
      },
      {
        title: "Ujian Seleksi Masuk Santri Baru Gelombang I",
        slugUrl: "ujian-seleksi-psb-gelombang-1",
        eventDate: new Date(now + 22 * 24 * 60 * 60 * 1000),
        location: "Gedung Kampus Terpadu Babakan Jamanis",
        description:
          "Tes baca Al-Qur'an, wawancara calon santri & wali santri, serta pemetaan kemampuan akademik.",
        isPublished: true,
      },
      {
        title: "Bahtsul Masail Kubro Santri Se-Priangan Timur",
        slugUrl: "bahtsul-masail-kubro-santri",
        eventDate: new Date(now + 35 * 24 * 60 * 60 * 1000),
        location: "Aula Utama Pondok Pesantren",
        description:
          "Forum kajian fiqih aktual kontemporer menghadirkan delegasi pesantren se-Priangan Timur dan Pangandaran.",
        isPublished: true,
      },
      {
        title: "Haflah Akhirussanah & Wisuda Tahfidz 30 Juz",
        slugUrl: "haflah-akhirussanah-wisuda-tahfidz",
        eventDate: new Date(now + 50 * 24 * 60 * 60 * 1000),
        location: "Halaman Utama Pesantren Babakan Jamanis",
        description:
          "Pelepasan santri kelas akhir RA, MI, MTs, MA, dan pengukuhan wisudawan tahfidz Al-Qur'an.",
        isPublished: true,
      },
    ]);
    console.log("Agenda mendatang awal berhasil ditambahkan.");
  }

  // 9. Routine Schedules (Jadwal Pengajian Rutin)
  const [{ value: scheduleCount }] = await db.select({ value: count() }).from(routineSchedules);
  if (scheduleCount === 0) {
    await db.insert(routineSchedules).values([
      {
        title: "Pengajian Kitab Tafsir & Tahfidz Pagi",
        dayOfWeek: "Setiap Hari (Kecuali Ahad)",
        timeRange: "05.00 - 06.15 WIB",
        kitabOrTopic: "Tafsir Jalalain & Setoran Al-Qur'an",
        ustadzName: "KH. Ahmad Syaefullah, M.Ag.",
        location: "Masjid Jami' Pesantren",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Halaqah Ilmu Shorof & Nahwu",
        dayOfWeek: "Senin - Kamis",
        timeRange: "16.00 - 17.15 WIB",
        kitabOrTopic: "Syarah Kailani & Alfiyah Ibnu Malik",
        ustadzName: "Ust. H. Muhammad Ridwan Fauzi, Lc.",
        location: "Aula Madrasah Diniyah",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "Kajian Ilmu Mantiq & Logika Islam",
        dayOfWeek: "Selasa & Jum'at",
        timeRange: "19.30 - 21.00 WIB",
        kitabOrTopic: "Sullamul Munawroq",
        ustadzName: "Ust. Cepi Abdul Mughni, M.Pd.",
        location: "Serambi Masjid Jami'",
        sortOrder: 3,
        isActive: true,
      },
      {
        title: "Pengajian Umum Masyarakat & Wali Santri",
        dayOfWeek: "Ahad Pagi",
        timeRange: "08.00 - 10.00 WIB",
        kitabOrTopic: "Riyadhus Shalihin & Fiqih Ibadah",
        ustadzName: "Dewan Pengasuh Pondok",
        location: "Masjid Jami' Babakan Jamanis",
        sortOrder: 4,
        isActive: true,
      },
    ]);
    console.log("Jadwal pengajian rutin awal berhasil ditambahkan.");
  }

  // 10. Galleries
  const [{ value: galleryCount }] = await db.select({ value: count() }).from(galleries);
  if (galleryCount === 0) {
    await db.insert(galleries).values([
      {
        title: "Pengajian Bandongan Kitab Kuning di Masjid Jami'",
        imageUrl: "/images/seed/galeri-1.svg",
        category: "Kajian Kitab",
        sortOrder: 1,
      },
      {
        title: "Suasana Pembelajaran Santri Madrasah Aliyah",
        imageUrl: "/images/seed/galeri-2.svg",
        category: "Pendidikan Formal",
        sortOrder: 2,
      },
      {
        title: "Halaqah Tahfidz Al-Qur'an Ba'da Subuh",
        imageUrl: "/images/seed/galeri-3.svg",
        category: "Tahfidz",
        sortOrder: 3,
      },
      {
        title: "Musyawarah & Bahtsul Masail Santri Takhassus",
        imageUrl: "/images/seed/galeri-4.svg",
        category: "Kajian Kitab",
        sortOrder: 4,
      },
      {
        title: "Kegiatan Ekstrakurikuler Pramuka & Kepemimpinan",
        imageUrl: "/images/seed/galeri-5.svg",
        category: "Kegiatan Santri",
        sortOrder: 5,
      },
      {
        title: "Kompleks Gedung Asrama & Masjid Babakan Jamanis",
        imageUrl: "/images/seed/galeri-6.svg",
        category: "Lingkungan Pondok",
        sortOrder: 6,
      },
    ]);
    console.log("Galeri kegiatan awal berhasil ditambahkan.");
  }

  // 11. Documents (Unduhan PDF)
  const [{ value: docCount }] = await db.select({ value: count() }).from(documents);
  if (docCount === 0) {
    await db.insert(documents).values([
      {
        title: "Brosur Resmi PSB Tahun Ajaran 2026/2027",
        category: "PSB",
        description:
          "Informasi lengkap rincian program pendidikan RA–Perguruan Tinggi, jadwal gelombang, persyaratan berkas, dan panduan daftar ulang.",
        fileUrl: "/docs/brosur-psb-contoh.pdf",
        fileSizeKb: 420,
        isPublished: true,
      },
      {
        title: "Kalender Akademik & Kepesantrenan 2026/2027",
        category: "Akademik",
        description:
          "Jadwal tahunan ujian madrasah, imtihan diniyah, jadwal kepulangan/liburan santri, serta peringatan hari besar Islam.",
        fileUrl: "/docs/kalender-akademik-contoh.pdf",
        fileSizeKb: 280,
        isPublished: true,
      },
      {
        title: "Buku Panduan Tata Tertib & Wali Santri",
        category: "Umum",
        description:
          "Pedoman adab, aturan kunjungan wali santri, dan ketentuan perizinan di Pondok Pesantren Riyadlushorfi Wal Mantiq.",
        fileUrl: "/docs/panduan-wali-santri-contoh.pdf",
        fileSizeKb: 350,
        isPublished: true,
      },
    ]);
    console.log("Dokumen unduhan contoh awal berhasil ditambahkan.");
  }
}

async function main() {
  try {
    if (!process.env.DATABASE_URL) {
      console.error("ERROR: DATABASE_URL belum diatur di .env.local atau environment variable.");
      process.exit(1);
    }

    await safeMigrateSchema();
    await seedIfEmpty();
    console.log("Proses Safe Migrate & Seeding selesai tanpa menghapus data eksisting.");
    process.exit(0);
  } catch (err) {
    console.error("Terjadi kesalahan saat Safe Migrate & Seeding:", err);
    process.exit(1);
  }
}

main();

