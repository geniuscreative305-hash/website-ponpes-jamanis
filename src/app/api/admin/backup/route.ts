import { eq } from "drizzle-orm";
import { db } from "@/db";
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
} from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";
import { sanitizeCustomCss, sanitizeHtmlContent, sanitizePlainText } from "@/lib/sanitize";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const [
    settingsRows,
    heroRows,
    menuRows,
    pageRows,
    instRows,
    postRows,
    eventRows,
    scheduleRows,
    asatidzRows,
    galleryRows,
    docRows,
  ] = await Promise.all([
    db.select().from(siteSettings),
    db.select().from(heroSlides),
    db.select().from(navigationMenus),
    db.select().from(pages),
    db.select().from(institutions),
    db.select().from(posts),
    db.select().from(events),
    db.select().from(routineSchedules),
    db.select().from(asatidz),
    db.select().from(galleries),
    db.select().from(documents),
  ]);

  return jsonOk({
    exportedAt: new Date().toISOString(),
    version: "2.0",
    tables: {
      siteSettings: settingsRows,
      heroSlides: heroRows,
      navigationMenus: menuRows,
      pages: pageRows,
      institutions: instRows,
      posts: postRows,
      events: eventRows,
      routineSchedules: scheduleRows,
      asatidz: asatidzRows,
      galleries: galleryRows,
      documents: docRows,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: {
    tables?: {
      siteSettings?: Array<Record<string, unknown>>;
      heroSlides?: Array<Record<string, unknown>>;
      pages?: Array<Record<string, unknown>>;
      institutions?: Array<Record<string, unknown>>;
      posts?: Array<Record<string, unknown>>;
      events?: Array<Record<string, unknown>>;
      routineSchedules?: Array<Record<string, unknown>>;
      asatidz?: Array<Record<string, unknown>>;
      galleries?: Array<Record<string, unknown>>;
      documents?: Array<Record<string, unknown>>;
    };
  };

  try {
    body = await request.json();
  } catch {
    return jsonError("Format JSON backup tidak valid.", 400);
  }

  const tables = body?.tables;
  if (!tables || typeof tables !== "object") {
    return jsonError("Struktur JSON backup tidak valid (properti tables tidak ditemukan).", 400);
  }

  let restoredCounts = 0;

  // Restore non-destruktif (upsert berdasarkan slug/judul agar aman tanpa menghapus paksa)
  if (Array.isArray(tables.siteSettings) && tables.siteSettings[0]) {
    const s = tables.siteSettings[0];
    const [existing] = await db.select().from(siteSettings).limit(1);
    const payload = {
      siteName: sanitizePlainText(String(s.siteName || "Pondok Pesantren Riyadlushorfi Wal Mantiq"), 180),
      tagline: sanitizePlainText(String(s.tagline || "Babakan Jamanis Parigi"), 150),
      tabTitle: sanitizePlainText(String(s.tabTitle || ""), 200),
      metaDescription: sanitizePlainText(String(s.metaDescription || ""), 400),
      customCss: sanitizeCustomCss(String(s.customCss || "")),
      updatedAt: new Date(),
    };
    if (existing) {
      await db.update(siteSettings).set(payload).where(eq(siteSettings.id, existing.id));
    } else {
      await db.insert(siteSettings).values(payload);
    }
    restoredCounts++;
  }

  if (Array.isArray(tables.pages)) {
    for (const p of tables.pages) {
      const slugUrl = String(p.slugUrl || "").trim();
      if (!slugUrl) continue;
      await db
        .insert(pages)
        .values({
          title: sanitizePlainText(String(p.title || slugUrl), 180),
          slugUrl,
          contentHtml: sanitizeHtmlContent(String(p.contentHtml || "")),
          heroImageUrl: p.heroImageUrl ? String(p.heroImageUrl) : null,
          metaTitle: p.metaTitle ? sanitizePlainText(String(p.metaTitle), 180) : null,
          metaDescription: p.metaDescription
            ? sanitizePlainText(String(p.metaDescription), 350)
            : null,
          isPublished: p.isPublished !== false,
          updatedAt: new Date(),
        })
        .onConflictDoNothing({ target: pages.slugUrl });
      restoredCounts++;
    }
  }

  if (Array.isArray(tables.institutions)) {
    for (const inst of tables.institutions) {
      const slugUrl = String(inst.slugUrl || "").trim();
      if (!slugUrl) continue;
      await db
        .insert(institutions)
        .values({
          name: sanitizePlainText(String(inst.name || slugUrl), 160),
          slugUrl,
          category: inst.category === "kepesantrenan" ? "kepesantrenan" : "formal",
          shortDesc: sanitizePlainText(String(inst.shortDesc || ""), 350),
          fullContentHtml: sanitizeHtmlContent(String(inst.fullContentHtml || "")),
          thumbnailUrl: inst.thumbnailUrl ? String(inst.thumbnailUrl) : null,
          externalPsbUrl: inst.externalPsbUrl ? String(inst.externalPsbUrl) : null,
          sortOrder: Number(inst.sortOrder) || 0,
          isActive: inst.isActive !== false,
        })
        .onConflictDoNothing({ target: institutions.slugUrl });
      restoredCounts++;
    }
  }

  if (Array.isArray(tables.posts)) {
    for (const post of tables.posts) {
      const slugUrl = String(post.slugUrl || "").trim();
      if (!slugUrl) continue;
      await db
        .insert(posts)
        .values({
          title: sanitizePlainText(String(post.title || slugUrl), 220),
          slugUrl,
          excerpt: sanitizePlainText(String(post.excerpt || ""), 450),
          contentHtml: sanitizeHtmlContent(String(post.contentHtml || "")),
          thumbnailUrl: post.thumbnailUrl ? String(post.thumbnailUrl) : null,
          category: sanitizePlainText(String(post.category || "Berita"), 60),
          authorId: auth.user.id,
          status: post.status === "published" ? "published" : "draft",
          metaTitle: post.metaTitle ? sanitizePlainText(String(post.metaTitle), 180) : null,
          metaDescription: post.metaDescription
            ? sanitizePlainText(String(post.metaDescription), 350)
            : null,
          publishedAt: post.publishedAt ? new Date(String(post.publishedAt)) : new Date(),
        })
        .onConflictDoNothing({ target: posts.slugUrl });
      restoredCounts++;
    }
  }

  if (Array.isArray(tables.asatidz)) {
    for (const a of tables.asatidz) {
      const slugUrl = String(a.slugUrl || "").trim();
      if (!slugUrl) continue;
      await db
        .insert(asatidz)
        .values({
          fullName: sanitizePlainText(String(a.fullName || slugUrl), 160),
          slugUrl,
          roleTitle: sanitizePlainText(String(a.roleTitle || ""), 160),
          groupType: a.groupType === "pengasuh" ? "pengasuh" : "asatidz",
          birthPlace: sanitizePlainText(String(a.birthPlace || ""), 100),
          birthDate: sanitizePlainText(String(a.birthDate || ""), 20),
          subjectsTaught: Array.isArray(a.subjectsTaught)
            ? a.subjectsTaught.map((x) => sanitizePlainText(String(x), 100))
            : [],
          biographyHtml: sanitizeHtmlContent(String(a.biographyHtml || "")),
          photoUrl: a.photoUrl ? String(a.photoUrl) : null,
          isActive: a.isActive !== false,
          sortOrder: Number(a.sortOrder) || 0,
        })
        .onConflictDoNothing({ target: asatidz.slugUrl });
      restoredCounts++;
    }
  }

  revalidatePublicTags(Object.values(CACHE_TAGS), ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "RESTORE_BACKUP",
    targetTable: "system",
    targetId: "json-restore",
    details: `Restore non-destruktif dari file JSON (${restoredCounts} entri diproses)`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ restoredCounts });
}

