import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { asatidz } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizeHtmlContent, sanitizePlainText, slugify } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db
    .select()
    .from(asatidz)
    .orderBy(asc(asatidz.sortOrder), asc(asatidz.id));
  return jsonOk(rows);
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const fullName = sanitizePlainText(String(body.fullName || ""), 160);
  const slugUrl = slugify(String(body.slugUrl || fullName));
  if (!fullName || !slugUrl) {
    return jsonError("Nama lengkap dan slug wajib diisi.", 400);
  }

  const subjectsTaught = Array.isArray(body.subjectsTaught)
    ? body.subjectsTaught.map((s) => sanitizePlainText(String(s), 100)).filter(Boolean)
    : String(body.subjectsTaught || "")
        .split(",")
        .map((s) => sanitizePlainText(s, 100))
        .filter(Boolean);

  const [created] = await db
    .insert(asatidz)
    .values({
      fullName,
      slugUrl,
      roleTitle: sanitizePlainText(String(body.roleTitle || ""), 160),
      groupType: body.groupType === "pengasuh" ? "pengasuh" : "asatidz",
      birthPlace: sanitizePlainText(String(body.birthPlace || ""), 100),
      birthDate: sanitizePlainText(String(body.birthDate || ""), 20),
      subjectsTaught,
      biographyHtml: sanitizeHtmlContent(String(body.biographyHtml || "")),
      photoUrl: body.photoUrl ? String(body.photoUrl).trim() : null,
      isActive: body.isActive !== false,
      sortOrder: Number(body.sortOrder) || 0,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.ASATIDZ], ["/asatidz"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "asatidz",
    targetId: created.id,
    details: `Tambah asatidz: ${fullName}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(created, 201);
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const id = parsePositiveId(body.id);
  if (!id) return jsonError("ID asatidz tidak valid.", 400);

  const [existing] = await db.select().from(asatidz).where(eq(asatidz.id, id)).limit(1);
  if (!existing) return jsonError("Data asatidz tidak ditemukan.", 404);

  const fullName = sanitizePlainText(String(body.fullName || existing.fullName), 160);
  const slugUrl = slugify(String(body.slugUrl || existing.slugUrl));
  const nextPhoto = body.photoUrl ? String(body.photoUrl).trim() : null;

  if (existing.photoUrl && existing.photoUrl !== nextPhoto) {
    await deleteBlobIfManaged(existing.photoUrl);
  }

  const subjectsTaught = Array.isArray(body.subjectsTaught)
    ? body.subjectsTaught.map((s) => sanitizePlainText(String(s), 100)).filter(Boolean)
    : String(body.subjectsTaught || "")
        .split(",")
        .map((s) => sanitizePlainText(s, 100))
        .filter(Boolean);

  const [updated] = await db
    .update(asatidz)
    .set({
      fullName,
      slugUrl,
      roleTitle: sanitizePlainText(String(body.roleTitle || ""), 160),
      groupType: body.groupType === "pengasuh" ? "pengasuh" : "asatidz",
      birthPlace: sanitizePlainText(String(body.birthPlace || ""), 100),
      birthDate: sanitizePlainText(String(body.birthDate || ""), 20),
      subjectsTaught,
      biographyHtml: sanitizeHtmlContent(String(body.biographyHtml || "")),
      photoUrl: nextPhoto,
      isActive: body.isActive !== false,
      sortOrder: Number(body.sortOrder) || 0,
    })
    .where(eq(asatidz.id, id))
    .returning();

  revalidatePublicTags([CACHE_TAGS.ASATIDZ], ["/asatidz"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "asatidz",
    targetId: id,
    details: `Update asatidz: ${fullName}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID asatidz tidak valid.", 400);

  const [deleted] = await db.delete(asatidz).where(eq(asatidz.id, id)).returning();
  if (!deleted) return jsonError("Data asatidz tidak ditemukan.", 404);

  if (deleted.photoUrl) {
    await deleteBlobIfManaged(deleted.photoUrl);
  }

  revalidatePublicTags([CACHE_TAGS.ASATIDZ], ["/asatidz"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "asatidz",
    targetId: id,
    details: `Hapus asatidz: ${deleted.fullName}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

