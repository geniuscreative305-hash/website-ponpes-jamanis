import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { galleries } from "@/db/schema";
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
    .from(galleries)
    .orderBy(asc(galleries.sortOrder), desc(galleries.createdAt));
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

  const title = sanitizePlainText(String(body.title || ""), 160);
  const imageUrl = String(body.imageUrl || "").trim();
  if (!title || !imageUrl) {
    return jsonError("Judul dan URL foto wajib diisi.", 400);
  }

  const [created] = await db
    .insert(galleries)
    .values({
      title,
      imageUrl,
      category: sanitizePlainText(String(body.category || "Kegiatan Santri"), 80),
      sortOrder: Number(body.sortOrder) || 0,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.GALLERIES], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "galleries",
    targetId: created.id,
    details: `Tambah galeri: ${title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(created, 201);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID galeri tidak valid.", 400);

  const [deleted] = await db.delete(galleries).where(eq(galleries.id, id)).returning();
  if (!deleted) return jsonError("Foto galeri tidak ditemukan.", 404);

  await deleteBlobIfManaged(deleted.imageUrl);

  revalidatePublicTags([CACHE_TAGS.GALLERIES], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "galleries",
    targetId: id,
    details: `Hapus galeri: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

