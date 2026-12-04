import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import {
  asatidz,
  documents,
  events,
  galleries,
  heroSlides,
  institutions,
  navigationMenus,
  pages,
  posts,
  routineSchedules,
  siteSettings,
  SocialLinks,
  StatItem,
  HeroSlideItem,
} from "@/db/schema";
import { CACHE_TAGS } from "./cache";

export interface SiteSettingsDTO {
  id: number;
  siteName: string;
  tagline: string;
  tabTitle: string;
  metaDescription: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  footerLogoUrl: string | null;
  address: string;
  whatsappNumber: string;
  email: string;
  socialLinksJson: SocialLinks;
  psbExternalUrl: string;
  announcementActive: boolean;
  announcementText: string;
  announcementLink: string;
  sambutanTitle: string;
  sambutanQuote: string;
  sambutanName: string;
  sambutanRole: string;
  sambutanPhotoUrl: string | null;
  videoProfilUrl: string | null;
  statsJson: StatItem[];
  heroSlidesJson: HeroSlideItem[];
  customCss: string;
}

export const DEFAULT_HERO_SLIDES: HeroSlideItem[] = [
  {
    imageUrl: "/images/seed/hero-ponpes.svg",
    title: "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak",
    subtitle:
      "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi. Pusat Tafaqquh Fiddin, Ilmu Shorof, Mantiq, dan Pendidikan Formal RA hingga Perguruan Tinggi.",
  },
  {
    imageUrl: "/images/seed/hero-ponpes-2.svg",
    title: "Sinergi Kurikulum Madrasah Formal & Pengajian Kitab Kuning",
    subtitle:
      "Membina santri unggul dalam ilmu alat Shorof dan Mantiq serta berprestasi di jenjang RA, MI, MTs/SMP, MA, hingga Perguruan Tinggi.",
  },
  {
    imageUrl: "/images/seed/hero-ponpes-3.svg",
    title: "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027",
    subtitle:
      "Mari bergabung bersama keluarga besar Pondok Pesantren Riyadlushorfi Wal Mantiq di lingkungan asri Babakan Jamanis Parigi.",
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsDTO = {
  id: 1,
  siteName: "Pondok Pesantren Riyadlushorfi Wal Mantiq",
  tagline: "Babakan Jamanis Parigi",
  tabTitle: "Pondok Pesantren Riyadlushorfi Wal Mantiq | Babakan Jamanis Parigi",
  metaDescription:
    "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi. Pusat Tafaqquh Fiddin, Ilmu Shorof, Mantiq, dan Pendidikan Formal RA hingga Perguruan Tinggi.",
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
  },
  psbExternalUrl: "https://psb.riyadlushorfi.ponpes.id",
  announcementActive: true,
  announcementText:
    "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027 Gelombang I Telah Dibuka!",
  announcementLink: "/info-psb",
  sambutanTitle: "Sambutan Dewan Pengasuh",
  sambutanQuote:
    "Pondok Pesantren Riyadlushorfi Wal Mantiq hadir menjaga tradisi keilmuan salaf yang kokoh dalam ilmu alat Shorof dan Mantiq, sekaligus membekali santri dengan kompetensi pendidikan formal dari RA hingga Perguruan Tinggi agar siap berkhidmat untuk umat.",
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
  heroSlidesJson: DEFAULT_HERO_SLIDES,
  customCss: "",
};

export interface MenuTreeItem {
  id: number;
  label: string;
  urlType: string;
  slugOrUrl: string;
  openNewTab: boolean;
  sortOrder: number;
  children: MenuTreeItem[];
}

export const getPublicSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsDTO> => {
    if (!isDatabaseConfigured()) return DEFAULT_SITE_SETTINGS;
    try {
      const [row] = await db.select().from(siteSettings).limit(1);
      if (!row) return DEFAULT_SITE_SETTINGS;
      return {
        ...row,
        socialLinksJson: row.socialLinksJson || {},
        statsJson:
          Array.isArray(row.statsJson) && row.statsJson.length > 0
            ? row.statsJson
            : DEFAULT_SITE_SETTINGS.statsJson,
        heroSlidesJson:
          Array.isArray(row.heroSlidesJson) && row.heroSlidesJson.length > 0
            ? row.heroSlidesJson
            : DEFAULT_HERO_SLIDES,
        customCss: row.customCss || "",
      };
    } catch {
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ["public-site-settings"],
  { tags: [CACHE_TAGS.SITE_SETTINGS], revalidate: 3600 }
);

export const getPublicHeroSlides = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(heroSlides)
        .where(eq(heroSlides.isActive, true))
        .orderBy(asc(heroSlides.orderIndex), asc(heroSlides.id));
    } catch {
      return [];
    }
  },
  ["public-hero-slides"],
  { tags: [CACHE_TAGS.HERO_SLIDES], revalidate: 3600 }
);

export const getPublicNavigationMenus = unstable_cache(
  async (): Promise<MenuTreeItem[]> => {
    if (!isDatabaseConfigured()) return [];
    try {
      const rows = await db
        .select()
        .from(navigationMenus)
        .where(eq(navigationMenus.isVisible, true))
        .orderBy(asc(navigationMenus.sortOrder), asc(navigationMenus.id));

      const map = new Map<number, MenuTreeItem>();
      const roots: MenuTreeItem[] = [];

      for (const r of rows) {
        map.set(r.id, {
          id: r.id,
          label: r.label,
          urlType: r.urlType,
          slugOrUrl: r.slugOrUrl,
          openNewTab: r.openNewTab,
          sortOrder: r.sortOrder,
          children: [],
        });
      }

      for (const r of rows) {
        const node = map.get(r.id)!;
        if (r.parentId && map.has(r.parentId)) {
          map.get(r.parentId)!.children.push(node);
        } else {
          roots.push(node);
        }
      }

      return roots;
    } catch {
      return [];
    }
  },
  ["public-navigation-menus"],
  { tags: [CACHE_TAGS.MENUS], revalidate: 3600 }
);

export const getPublicInstitutions = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(institutions)
        .where(eq(institutions.isActive, true))
        .orderBy(asc(institutions.sortOrder), asc(institutions.id));
    } catch {
      return [];
    }
  },
  ["public-institutions"],
  { tags: [CACHE_TAGS.INSTITUTIONS], revalidate: 3600 }
);

export async function getPublicInstitutionBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const [row] = await db
      .select()
      .from(institutions)
      .where(and(eq(institutions.slugUrl, slug), eq(institutions.isActive, true)))
      .limit(1);
    return row || null;
  } catch {
    return null;
  }
}

export const getPublicLatestPosts = unstable_cache(
  async (limitCount = 4) => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(posts)
        .where(eq(posts.status, "published"))
        .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
        .limit(limitCount);
    } catch {
      return [];
    }
  },
  ["public-latest-posts"],
  { tags: [CACHE_TAGS.POSTS], revalidate: 3600 }
);

export async function getPublicPostsPaginated(opts: {
  page: number;
  pageSize: number;
  category?: string;
  query?: string;
}) {
  if (!isDatabaseConfigured()) {
    return { items: [], total: 0, categories: [] as string[] };
  }
  try {
    const conditions = [eq(posts.status, "published")];
    if (opts.category && opts.category !== "Semua") {
      conditions.push(eq(posts.category, opts.category));
    }
    if (opts.query && opts.query.trim()) {
      const q = `%${opts.query.trim()}%`;
      const searchCond = or(ilike(posts.title, q), ilike(posts.excerpt, q));
      if (searchCond) conditions.push(searchCond);
    }

    const whereClause = and(...conditions);
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(posts)
      .where(whereClause);

    const items = await db
      .select()
      .from(posts)
      .where(whereClause)
      .orderBy(desc(posts.publishedAt), desc(posts.createdAt))
      .limit(opts.pageSize)
      .offset((opts.page - 1) * opts.pageSize);

    const catRows = await db
      .selectDistinct({ category: posts.category })
      .from(posts)
      .where(eq(posts.status, "published"));

    return {
      items,
      total: count || 0,
      categories: catRows.map((c) => c.category),
    };
  } catch {
    return { items: [], total: 0, categories: [] as string[] };
  }
}

export async function getPublicPostBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const [row] = await db
      .select()
      .from(posts)
      .where(and(eq(posts.slugUrl, slug), eq(posts.status, "published")))
      .limit(1);
    return row || null;
  } catch {
    return null;
  }
}

export const getPublicUpcomingEvents = unstable_cache(
  async (limitCount = 4) => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(events)
        .where(eq(events.isPublished, true))
        .orderBy(asc(events.eventDate))
        .limit(limitCount);
    } catch {
      return [];
    }
  },
  ["public-upcoming-events"],
  { tags: [CACHE_TAGS.EVENTS], revalidate: 3600 }
);

export const getPublicRoutineSchedules = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(routineSchedules)
        .where(eq(routineSchedules.isActive, true))
        .orderBy(asc(routineSchedules.sortOrder), asc(routineSchedules.id));
    } catch {
      return [];
    }
  },
  ["public-routine-schedules"],
  { tags: [CACHE_TAGS.SCHEDULES], revalidate: 3600 }
);

export const getPublicAsatidz = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(asatidz)
        .where(eq(asatidz.isActive, true))
        .orderBy(asc(asatidz.sortOrder), asc(asatidz.id));
    } catch {
      return [];
    }
  },
  ["public-asatidz"],
  { tags: [CACHE_TAGS.ASATIDZ], revalidate: 3600 }
);

export const getPublicGalleries = unstable_cache(
  async (limitCount = 12) => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(galleries)
        .orderBy(asc(galleries.sortOrder), desc(galleries.createdAt))
        .limit(limitCount);
    } catch {
      return [];
    }
  },
  ["public-galleries"],
  { tags: [CACHE_TAGS.GALLERIES], revalidate: 3600 }
);

export const getPublicDocuments = unstable_cache(
  async () => {
    if (!isDatabaseConfigured()) return [];
    try {
      return await db
        .select()
        .from(documents)
        .where(eq(documents.isPublished, true))
        .orderBy(desc(documents.createdAt));
    } catch {
      return [];
    }
  },
  ["public-documents"],
  { tags: [CACHE_TAGS.DOCUMENTS], revalidate: 3600 }
);

export async function getPublicPageBySlug(slug: string) {
  if (!isDatabaseConfigured()) return null;
  try {
    const [row] = await db
      .select()
      .from(pages)
      .where(and(eq(pages.slugUrl, slug), eq(pages.isPublished, true)))
      .limit(1);
    return row || null;
  } catch {
    return null;
  }
}

export async function getSitemapRecords() {
  if (!isDatabaseConfigured()) {
    return { pages: [], institutions: [], posts: [] };
  }
  try {
    const [pageRows, instRows, postRows] = await Promise.all([
      db
        .select({ slugUrl: pages.slugUrl, updatedAt: pages.updatedAt })
        .from(pages)
        .where(eq(pages.isPublished, true)),
      db
        .select({ slugUrl: institutions.slugUrl })
        .from(institutions)
        .where(eq(institutions.isActive, true)),
      db
        .select({ slugUrl: posts.slugUrl, publishedAt: posts.publishedAt })
        .from(posts)
        .where(eq(posts.status, "published")),
    ]);
    return { pages: pageRows, institutions: instRows, posts: postRows };
  } catch {
    return { pages: [], institutions: [], posts: [] };
  }
}

