import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { heroSlides } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db
    .select()
    .from(heroSlides)
    .orderBy(asc(heroSlides.orderIndex), asc(heroSlides.id));
  return jsonOk(rows);
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const title = sanitizePlainText(String(body.title || ""), 180);
  const imageUrl = String(body.imageUrl || "").trim();
  if (!title || !imageUrl) {
    return jsonError("Judul slide dan URL gambar wajib diisi.", 400);
  }

  const [created] = await db
    .insert(heroSlides)
    .values({
      badgeText: sanitizePlainText(String(body.badgeText || "Babakan Jamanis Parigi"), 80),
      title,
      subtitle: sanitizePlainText(String(body.subtitle || ""), 400),
      imageUrl,
      cta1Text: sanitizePlainText(String(body.cta1Text || "Info Pendaftaran Santri Baru"), 80),
      cta1Url: String(body.cta1Url || "/info-psb").trim(),
      cta2Text: sanitizePlainText(String(body.cta2Text || "Jelajahi Jenjang Pendidikan"), 80),
      cta2Url: String(body.cta2Url || "#lembaga").trim(),
      orderIndex: Number(body.orderIndex) || 0,
      isActive: body.isActive !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.HERO_SLIDES], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "hero_slides",
    targetId: created.id,
    details: `Tambah hero slide: ${title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(created, 201);
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const id = parsePositiveId(body.id);
  if (!id) return jsonError("ID hero slide tidak valid.", 400);

  const [existing] = await db.select().from(heroSlides).where(eq(heroSlides.id, id)).limit(1);
  if (!existing) return jsonError("Hero slide tidak ditemukan.", 404);

  const nextImage = String(body.imageUrl || existing.imageUrl).trim();
  if (existing.imageUrl && existing.imageUrl !== nextImage) {
    await deleteBlobIfManaged(existing.imageUrl);
  }

  const [updated] = await db
    .update(heroSlides)
    .set({
      badgeText: sanitizePlainText(String(body.badgeText || existing.badgeText), 80),
      title: sanitizePlainText(String(body.title || existing.title), 180),
      subtitle: sanitizePlainText(String(body.subtitle ?? existing.subtitle), 400),
      imageUrl: nextImage,
      cta1Text: sanitizePlainText(String(body.cta1Text ?? existing.cta1Text), 80),
      cta1Url: String(body.cta1Url ?? existing.cta1Url).trim(),
      cta2Text: sanitizePlainText(String(body.cta2Text ?? existing.cta2Text), 80),
      cta2Url: String(body.cta2Url ?? existing.cta2Url).trim(),
      orderIndex: Number(body.orderIndex) || 0,
      isActive: body.isActive !== false,
    })
    .where(eq(heroSlides.id, id))
    .returning();

  revalidatePublicTags([CACHE_TAGS.HERO_SLIDES], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "hero_slides",
    targetId: id,
    details: `Update hero slide: ${updated.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID hero slide tidak valid.", 400);

  const [deleted] = await db.delete(heroSlides).where(eq(heroSlides.id, id)).returning();
  if (!deleted) return jsonError("Hero slide tidak ditemukan.", 404);

  await deleteBlobIfManaged(deleted.imageUrl);

  revalidatePublicTags([CACHE_TAGS.HERO_SLIDES], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "hero_slides",
    targetId: id,
    details: `Hapus hero slide: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

