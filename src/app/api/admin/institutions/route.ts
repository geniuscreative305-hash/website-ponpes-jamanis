import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { institutions } from "@/db/schema";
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
    .from(institutions)
    .orderBy(asc(institutions.sortOrder), asc(institutions.id));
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

  const name = sanitizePlainText(String(body.name || ""), 160);
  const slugUrl = slugify(String(body.slugUrl || name));
  if (!name || !slugUrl) {
    return jsonError("Nama lembaga dan slug wajib diisi.", 400);
  }

  const [created] = await db
    .insert(institutions)
    .values({
      name,
      slugUrl,
      category: body.category === "kepesantrenan" ? "kepesantrenan" : "formal",
      shortDesc: sanitizePlainText(String(body.shortDesc || ""), 350),
      fullContentHtml: sanitizeHtmlContent(String(body.fullContentHtml || "")),
      thumbnailUrl: body.thumbnailUrl ? String(body.thumbnailUrl).trim() : null,
      externalPsbUrl: body.externalPsbUrl ? String(body.externalPsbUrl).trim() : null,
      sortOrder: Number(body.sortOrder) || 0,
      isActive: body.isActive !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.INSTITUTIONS], ["/", `/pendidikan/${slugUrl}`]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "institutions",
    targetId: created.id,
    details: `Tambah lembaga: ${name}`,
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
  if (!id) return jsonError("ID lembaga tidak valid.", 400);

  const [existing] = await db
    .select()
    .from(institutions)
    .where(eq(institutions.id, id))
    .limit(1);
  if (!existing) return jsonError("Lembaga tidak ditemukan.", 404);

  const name = sanitizePlainText(String(body.name || existing.name), 160);
  const slugUrl = slugify(String(body.slugUrl || existing.slugUrl));
  const nextThumb = body.thumbnailUrl ? String(body.thumbnailUrl).trim() : null;

  if (existing.thumbnailUrl && existing.thumbnailUrl !== nextThumb) {
    await deleteBlobIfManaged(existing.thumbnailUrl);
  }

  const [updated] = await db
    .update(institutions)
    .set({
      name,
      slugUrl,
      category: body.category === "kepesantrenan" ? "kepesantrenan" : "formal",
      shortDesc: sanitizePlainText(String(body.shortDesc || ""), 350),
      fullContentHtml: sanitizeHtmlContent(String(body.fullContentHtml || "")),
      thumbnailUrl: nextThumb,
      externalPsbUrl: body.externalPsbUrl ? String(body.externalPsbUrl).trim() : null,
      sortOrder: Number(body.sortOrder) || 0,
      isActive: body.isActive !== false,
    })
    .where(eq(institutions.id, id))
    .returning();

  revalidatePublicTags(
    [CACHE_TAGS.INSTITUTIONS],
    ["/", `/pendidikan/${existing.slugUrl}`, `/pendidikan/${slugUrl}`]
  );
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "institutions",
    targetId: id,
    details: `Update lembaga: ${name}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID lembaga tidak valid.", 400);

  const [deleted] = await db
    .delete(institutions)
    .where(eq(institutions.id, id))
    .returning();
  if (!deleted) return jsonError("Lembaga tidak ditemukan.", 404);

  if (deleted.thumbnailUrl) {
    await deleteBlobIfManaged(deleted.thumbnailUrl);
  }

  revalidatePublicTags([CACHE_TAGS.INSTITUTIONS], ["/", `/pendidikan/${deleted.slugUrl}`]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "institutions",
    targetId: id,
    details: `Hapus lembaga: ${deleted.name}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

