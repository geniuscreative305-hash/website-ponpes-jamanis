import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { sanitizeCustomCss, sanitizePlainText } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const [row] = await db.select().from(siteSettings).limit(1);
  return jsonOk(row || null);
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload JSON tidak valid.", 400);
  }

  const [existing] = await db.select().from(siteSettings).limit(1);

  const nextPayload = {
    siteName: sanitizePlainText(
      String(body.siteName || existing?.siteName || "Pondok Pesantren Riyadlushorfi Wal Mantiq"),
      180
    ),
    tagline: sanitizePlainText(
      String(body.tagline || existing?.tagline || "Babakan Jamanis Parigi"),
      150
    ),
    tabTitle: sanitizePlainText(
      String(body.site_title ?? body.tabTitle ?? existing?.tabTitle ?? ""),
      200
    ),
    metaDescription: sanitizePlainText(
      String(body.metaDescription ?? existing?.metaDescription ?? ""),
      400
    ),
    logoUrl:
      body.pesantren_logo_url || body.logoUrl
        ? String(body.pesantren_logo_url || body.logoUrl).trim()
        : existing?.logoUrl || null,
    faviconUrl:
      body.site_favicon_url || body.faviconUrl
        ? String(body.site_favicon_url || body.faviconUrl).trim()
        : existing?.faviconUrl || null,
    footerLogoUrl: body.footerLogoUrl
      ? String(body.footerLogoUrl).trim()
      : existing?.footerLogoUrl || null,
    address: sanitizePlainText(String(body.address ?? existing?.address ?? ""), 400),
    whatsappNumber: sanitizePlainText(
      String(body.whatsappNumber ?? existing?.whatsappNumber ?? ""),
      30
    ),
    email: sanitizePlainText(String(body.email ?? existing?.email ?? ""), 120),
    socialLinksJson:
      typeof body.socialLinksJson === "object" && body.socialLinksJson !== null
        ? (body.socialLinksJson as Record<string, string>)
        : existing?.socialLinksJson || {},
    psbExternalUrl: String(body.psbExternalUrl ?? existing?.psbExternalUrl ?? "").trim(),
    announcementActive:
      body.announcementActive !== undefined
        ? Boolean(body.announcementActive)
        : existing?.announcementActive ?? true,
    announcementText: sanitizePlainText(
      String(body.announcementText ?? existing?.announcementText ?? ""),
      300
    ),
    announcementLink: String(
      body.announcementLink ?? existing?.announcementLink ?? "/info-psb"
    ).trim(),
    sambutanTitle: sanitizePlainText(
      String(body.sambutanTitle || existing?.sambutanTitle || "Sambutan Dewan Pengasuh"),
      150
    ),
    sambutanQuote: sanitizePlainText(
      String(body.sambutanQuote ?? existing?.sambutanQuote ?? ""),
      1500
    ),
    sambutanName: sanitizePlainText(
      String(body.sambutanName ?? existing?.sambutanName ?? ""),
      150
    ),
    sambutanRole: sanitizePlainText(
      String(body.sambutanRole ?? existing?.sambutanRole ?? ""),
      150
    ),
    sambutanPhotoUrl: body.sambutanPhotoUrl
      ? String(body.sambutanPhotoUrl).trim()
      : existing?.sambutanPhotoUrl || null,
    videoProfilUrl:
      body.videoProfilUrl !== undefined
        ? String(body.videoProfilUrl || "").trim()
        : existing?.videoProfilUrl || "",
    statsJson: Array.isArray(body.statsJson)
      ? body.statsJson.slice(0, 6).map((item: { value?: string; label?: string }) => ({
          value: sanitizePlainText(String(item.value || ""), 30),
          label: sanitizePlainText(String(item.label || ""), 80),
        }))
      : existing?.statsJson || [],
    heroSlidesJson: Array.isArray(body.heroSlidesJson)
      ? body.heroSlidesJson
          .slice(0, 5)
          .map((item: { imageUrl?: string; title?: string; subtitle?: string }) => ({
            imageUrl: String(item.imageUrl || "/images/seed/hero-ponpes.svg").trim(),
            title: sanitizePlainText(String(item.title || ""), 180),
            subtitle: sanitizePlainText(String(item.subtitle || ""), 320),
          }))
      : existing?.heroSlidesJson || [],
    customCss:
      body.customCss !== undefined || body.custom_css !== undefined
        ? sanitizeCustomCss(String(body.customCss ?? body.custom_css ?? ""))
        : existing?.customCss || "",
    updatedAt: new Date(),
  };

  if (existing) {
    if (existing.logoUrl && existing.logoUrl !== nextPayload.logoUrl) {
      await deleteBlobIfManaged(existing.logoUrl);
    }
    if (existing.faviconUrl && existing.faviconUrl !== nextPayload.faviconUrl) {
      await deleteBlobIfManaged(existing.faviconUrl);
    }
    if (existing.footerLogoUrl && existing.footerLogoUrl !== nextPayload.footerLogoUrl) {
      await deleteBlobIfManaged(existing.footerLogoUrl);
    }
    if (existing.sambutanPhotoUrl && existing.sambutanPhotoUrl !== nextPayload.sambutanPhotoUrl) {
      await deleteBlobIfManaged(existing.sambutanPhotoUrl);
    }
    const nextSlideUrls = new Set(nextPayload.heroSlidesJson.map((s) => s.imageUrl));
    for (const oldSlide of existing.heroSlidesJson || []) {
      if (oldSlide.imageUrl && !nextSlideUrls.has(oldSlide.imageUrl)) {
        await deleteBlobIfManaged(oldSlide.imageUrl);
      }
    }

    const [updated] = await db
      .update(siteSettings)
      .set(nextPayload)
      .where(eq(siteSettings.id, existing.id))
      .returning();

    revalidatePublicTags([CACHE_TAGS.SITE_SETTINGS], ["/", "/info-psb"]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "UPDATE",
      targetTable: "site_settings",
      targetId: existing.id,
      details: "Memperbarui pengaturan global situs",
      ipAddress: getClientIp(request),
    });

    return jsonOk(updated);
  }

  const [created] = await db.insert(siteSettings).values(nextPayload).returning();
  revalidatePublicTags([CACHE_TAGS.SITE_SETTINGS], ["/"]);
  return jsonOk(created, 201);
}

