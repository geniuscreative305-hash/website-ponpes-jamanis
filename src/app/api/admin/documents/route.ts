import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { documents } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db.select().from(documents).orderBy(desc(documents.createdAt));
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

  const title = sanitizePlainText(String(body.title || ""), 180);
  const fileUrl = String(body.fileUrl || "").trim();
  if (!title || !fileUrl) {
    return jsonError("Judul dokumen dan file PDF wajib diisi.", 400);
  }

  const category =
    body.category === "PSB" || body.category === "Akademik" ? body.category : "Umum";

  const [created] = await db
    .insert(documents)
    .values({
      title,
      category,
      description: sanitizePlainText(String(body.description || ""), 450),
      fileUrl,
      fileSizeKb: Math.max(1, Number(body.fileSizeKb) || 0),
      isPublished: body.isPublished !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.DOCUMENTS], ["/unduhan", "/info-psb"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "documents",
    targetId: created.id,
    details: `Tambah dokumen PDF: ${title}`,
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
  if (!id) return jsonError("ID dokumen tidak valid.", 400);

  const [existing] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  if (!existing) return jsonError("Dokumen tidak ditemukan.", 404);

  const nextUrl = String(body.fileUrl || existing.fileUrl).trim();
  if (existing.fileUrl !== nextUrl) {
    await deleteBlobIfManaged(existing.fileUrl);
  }

  const category =
    body.category === "PSB" || body.category === "Akademik" ? body.category : "Umum";

  const [updated] = await db
    .update(documents)
    .set({
      title: sanitizePlainText(String(body.title || existing.title), 180),
      category,
      description: sanitizePlainText(String(body.description || ""), 450),
      fileUrl: nextUrl,
      fileSizeKb: Math.max(1, Number(body.fileSizeKb) || existing.fileSizeKb),
      isPublished: body.isPublished !== false,
    })
    .where(eq(documents.id, id))
    .returning();

  revalidatePublicTags([CACHE_TAGS.DOCUMENTS], ["/unduhan", "/info-psb"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "documents",
    targetId: id,
    details: `Update dokumen PDF: ${updated.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID dokumen tidak valid.", 400);

  const [deleted] = await db.delete(documents).where(eq(documents.id, id)).returning();
  if (!deleted) return jsonError("Dokumen tidak ditemukan.", 404);

  await deleteBlobIfManaged(deleted.fileUrl);

  revalidatePublicTags([CACHE_TAGS.DOCUMENTS], ["/unduhan", "/info-psb"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "documents",
    targetId: id,
    details: `Hapus dokumen PDF: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

