import { eq } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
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
    siteName: sanitizePlainText(String(body.siteName || "Pondok Pesantren Riyadlushorfi Wal Mantiq"), 180),
    tagline: sanitizePlainText(String(body.tagline || "Babakan Jamanis Parigi"), 150),
    tabTitle: sanitizePlainText(String(body.tabTitle || ""), 200),
    metaDescription: sanitizePlainText(String(body.metaDescription || ""), 400),
    logoUrl: body.logoUrl ? String(body.logoUrl).trim() : existing?.logoUrl || null,
    faviconUrl: body.faviconUrl ? String(body.faviconUrl).trim() : existing?.faviconUrl || null,
    footerLogoUrl: body.footerLogoUrl ? String(body.footerLogoUrl).trim() : existing?.footerLogoUrl || null,
    address: sanitizePlainText(String(body.address || ""), 400),
    whatsappNumber: sanitizePlainText(String(body.whatsappNumber || ""), 30),
    email: sanitizePlainText(String(body.email || ""), 120),
    socialLinksJson:
      typeof body.socialLinksJson === "object" && body.socialLinksJson !== null
        ? (body.socialLinksJson as Record<string, string>)
        : existing?.socialLinksJson || {},
    psbExternalUrl: String(body.psbExternalUrl || "").trim(),
    announcementActive: Boolean(body.announcementActive),
    announcementText: sanitizePlainText(String(body.announcementText || ""), 300),
    announcementLink: String(body.announcementLink || "/info-psb").trim(),
    sambutanTitle: sanitizePlainText(String(body.sambutanTitle || "Sambutan Dewan Pengasuh"), 150),
    sambutanQuote: sanitizePlainText(String(body.sambutanQuote || ""), 1500),
    sambutanName: sanitizePlainText(String(body.sambutanName || ""), 150),
    sambutanRole: sanitizePlainText(String(body.sambutanRole || ""), 150),
    sambutanPhotoUrl: body.sambutanPhotoUrl
      ? String(body.sambutanPhotoUrl).trim()
      : existing?.sambutanPhotoUrl || null,
    videoProfilUrl: body.videoProfilUrl ? String(body.videoProfilUrl).trim() : "",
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

