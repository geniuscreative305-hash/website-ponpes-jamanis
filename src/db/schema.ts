import {
  pgTable,
  serial,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
  AnyPgColumn,
} from "drizzle-orm/pg-core";

export interface StatItem {
  value: string;
  label: string;
}

export interface SocialLinks {
  instagram?: string;
  youtube?: string;
  facebook?: string;
  tiktok?: string;
}

export interface HeroSlideItem {
  imageUrl: string;
  title?: string;
  subtitle?: string;
}

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("editor"), // 'super_admin' | 'editor'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  siteName: text("site_name").notNull().default("Pondok Pesantren Riyadlushorfi Wal Mantiq"),
  tagline: text("tagline").notNull().default("Babakan Jamanis Parigi"),
  tabTitle: text("tab_title")
    .notNull()
    .default("Pondok Pesantren Riyadlushorfi Wal Mantiq | Babakan Jamanis Parigi"),
  metaDescription: text("meta_description")
    .notNull()
    .default(
      "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi, Pangandaran. Pusat Tafaqquh Fiddin, Ilmu Shorof, Mantiq, dan Pendidikan Formal RA hingga Perguruan Tinggi."
    ),
  logoUrl: text("logo_url").default("/images/seed/logo-ponpes.svg"),
  faviconUrl: text("favicon_url").default("/images/seed/favicon.svg"),
  footerLogoUrl: text("footer_logo_url").default("/images/seed/logo-ponpes.svg"),
  address: text("address")
    .notNull()
    .default("Dusun Babakan Jamanis, Desa Karangjaladri, Kec. Parigi, Kab. Pangandaran, Jawa Barat 46393"),
  whatsappNumber: text("whatsapp_number").notNull().default("6281234567890"),
  email: text("email").notNull().default("info@riyadlushorfi.ponpes.id"),
  socialLinksJson: jsonb("social_links_json").$type<SocialLinks>().notNull().default({}),
  psbExternalUrl: text("psb_external_url").notNull().default("https://psb.riyadlushorfi.ponpes.id"),
  announcementActive: boolean("announcement_active").notNull().default(true),
  announcementText: text("announcement_text")
    .notNull()
    .default("Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Gelombang I Telah Dibuka!"),
  announcementLink: text("announcement_link").notNull().default("/info-psb"),
  sambutanTitle: text("sambutan_title").notNull().default("Sambutan Dewan Pengasuh"),
  sambutanQuote: text("sambutan_quote")
    .notNull()
    .default(
      "Pondok Pesantren Riyadlushorfi Wal Mantiq hadir menjaga sanad keilmuan salaf yang kokoh dalam ilmu alat Shorof dan Mantiq, sekaligus membekali santri dengan kompetensi pendidikan formal dari RA hingga Perguruan Tinggi agar siap mengabdi di tengah umat."
    ),
  sambutanName: text("sambutan_name").notNull().default("KH. Ahmad Syaefullah, M.Ag."),
  sambutanRole: text("sambutan_role").notNull().default("Pengasuh Pondok Pesantren Riyadlushorfi Wal Mantiq"),
  sambutanPhotoUrl: text("sambutan_photo_url").default("/images/seed/pengasuh.svg"),
  videoProfilUrl: text("video_profil_url").default("https://www.youtube.com/watch?v=dQw4w9WgXcQ"),
  statsJson: jsonb("stats_json")
    .$type<StatItem[]>()
    .notNull()
    .default([
      { value: "1.250+", label: "Santri Mukim & Kalong" },
      { value: "48+", label: "Dewan Asatidz" },
      { value: "6", label: "Jenjang Pendidikan" },
      { value: "35+", label: "Tahun Pengabdian" },
    ]),
  heroSlidesJson: jsonb("hero_slides_json")
    .$type<HeroSlideItem[]>()
    .notNull()
    .default([
      {
        imageUrl: "/images/seed/hero-ponpes.svg",
        title: "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak",
        subtitle:
          "Pusat Tafaqquh Fiddin, Ilmu Shorof & Mantiq, serta Pendidikan Formal Terpadu di Babakan Jamanis Parigi.",
      },
      {
        imageUrl: "/images/seed/hero-ponpes-2.svg",
        title: "Pendidikan Berjenjang dari RA hingga Perguruan Tinggi",
        subtitle:
          "Sinergi kurikulum nasional dan pengajian kitab kuning bersanad dalam lingkungan asrama yang aman dan kondusif.",
      },
      {
        imageUrl: "/images/seed/hero-ponpes-3.svg",
        title: "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027",
        subtitle:
          "Mari bergabung bersama keluarga besar Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi.",
      },
    ]),
  customCss: text("custom_css").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const heroSlides = pgTable("hero_slides", {
  id: serial("id").primaryKey(),
  badgeText: text("badge_text").notNull().default("Babakan Jamanis Parigi"),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  imageUrl: text("image_url").notNull(),
  cta1Text: text("cta1_text").notNull().default("Info Pendaftaran Santri Baru"),
  cta1Url: text("cta1_url").notNull().default("/info-psb"),
  cta2Text: text("cta2_text").notNull().default("Jelajahi Jenjang Pendidikan"),
  cta2Url: text("cta2_url").notNull().default("#lembaga"),
  orderIndex: integer("order_index").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const navigationMenus = pgTable("navigation_menus", {
  id: serial("id").primaryKey(),
  label: text("label").notNull(),
  urlType: text("url_type").notNull().default("internal"), // 'internal' | 'external'
  slugOrUrl: text("slug_or_url").notNull(),
  parentId: integer("parent_id").references((): AnyPgColumn => navigationMenus.id, {
    onDelete: "cascade",
  }),
  sortOrder: integer("sort_order").notNull().default(0),
  openNewTab: boolean("open_new_tab").notNull().default(false),
  isVisible: boolean("is_visible").notNull().default(true),
});

export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slugUrl: text("slug_url").notNull().unique(),
  contentHtml: text("content_html").notNull(),
  heroImageUrl: text("hero_image_url"),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  isPublished: boolean("is_published").notNull().default(true),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const institutions = pgTable("institutions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slugUrl: text("slug_url").notNull().unique(),
  category: text("category").notNull().default("formal"), // 'formal' | 'kepesantrenan'
  shortDesc: text("short_desc").notNull(),
  fullContentHtml: text("full_content_html").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  externalPsbUrl: text("external_psb_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slugUrl: text("slug_url").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  contentHtml: text("content_html").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  category: text("category").notNull().default("Berita"),
  authorId: integer("author_id").references(() => users.id, { onDelete: "set null" }),
  status: text("status").notNull().default("draft"), // 'draft' | 'published'
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slugUrl: text("slug_url").notNull().unique(),
  eventDate: timestamp("event_date", { withTimezone: true }).notNull(),
  location: text("location").notNull(),
  description: text("description").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
});

export const routineSchedules = pgTable("routine_schedules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  dayOfWeek: text("day_of_week").notNull(),
  timeRange: text("time_range").notNull(),
  kitabOrTopic: text("kitab_or_topic").notNull(),
  ustadzName: text("ustadz_name").notNull(),
  location: text("location").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export const asatidz = pgTable("asatidz", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  slugUrl: text("slug_url").notNull().unique(),
  roleTitle: text("role_title").notNull(),
  groupType: text("group_type").notNull().default("asatidz"), // 'pengasuh' | 'asatidz'
  birthPlace: text("birth_place").notNull().default(""),
  birthDate: text("birth_date").notNull().default(""), // YYYY-MM-DD
  subjectsTaught: jsonb("subjects_taught").$type<string[]>().notNull().default([]),
  biographyHtml: text("biography_html").notNull().default(""),
  photoUrl: text("photo_url"),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const galleries = pgTable("galleries", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  imageUrl: text("image_url").notNull(),
  category: text("category").notNull().default("Kegiatan Santri"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull().default("Umum"), // 'PSB' | 'Akademik' | 'Umum'
  description: text("description").notNull().default(""),
  fileUrl: text("file_url").notNull(),
  fileSizeKb: integer("file_size_kb").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  action: text("action").notNull(),
  targetTable: text("target_table").notNull(),
  targetId: text("target_id").notNull(),
  details: text("details").notNull().default(""),
  ipAddress: text("ip_address").notNull().default("unknown"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  ipAddress: text("ip_address").notNull().unique(),
  failedCount: integer("failed_count").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  lastAttemptAt: timestamp("last_attempt_at", { withTimezone: true }).notNull().defaultNow(),
});

export const honeypotLogs = pgTable("honeypot_logs", {
  id: serial("id").primaryKey(),
  ipAddress: text("ip_address").notNull().default("unknown"),
  userAgent: text("user_agent").notNull().default(""),
  trapEndpoint: text("trap_endpoint").notNull(),
  attackType: text("attack_type").notNull().default("Scanner Probe"),
  payload: text("payload").notNull().default(""),
  isBlocked: boolean("is_blocked").notNull().default(false),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const blockedIps = pgTable("blocked_ips", {
  id: serial("id").primaryKey(),
  ipAddress: text("ip_address").notNull().unique(),
  reason: text("reason").notNull().default("Diblokir dari Log Keamanan CMS"),
  blockedBy: integer("blocked_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

