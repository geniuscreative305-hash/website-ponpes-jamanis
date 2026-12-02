import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { events } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText, slugify } from "@/lib/sanitize";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db.select().from(events).orderBy(asc(events.eventDate));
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

  const title = sanitizePlainText(String(body.title || ""), 200);
  const slugUrl = slugify(String(body.slugUrl || `${title}-${Date.now()}`));
  const eventDate = new Date(String(body.eventDate || ""));
  if (!title || Number.isNaN(eventDate.getTime())) {
    return jsonError("Judul agenda dan tanggal valid wajib diisi.", 400);
  }

  const [created] = await db
    .insert(events)
    .values({
      title,
      slugUrl,
      eventDate,
      location: sanitizePlainText(String(body.location || ""), 180),
      description: sanitizePlainText(String(body.description || ""), 600),
      isPublished: body.isPublished !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.EVENTS], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "events",
    targetId: created.id,
    details: `Tambah agenda: ${title}`,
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
  if (!id) return jsonError("ID agenda tidak valid.", 400);

  const title = sanitizePlainText(String(body.title || ""), 200);
  const eventDate = new Date(String(body.eventDate || ""));
  if (!title || Number.isNaN(eventDate.getTime())) {
    return jsonError("Judul agenda dan tanggal wajib diisi.", 400);
  }

  const [updated] = await db
    .update(events)
    .set({
      title,
      eventDate,
      location: sanitizePlainText(String(body.location || ""), 180),
      description: sanitizePlainText(String(body.description || ""), 600),
      isPublished: body.isPublished !== false,
    })
    .where(eq(events.id, id))
    .returning();

  if (!updated) return jsonError("Agenda tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.EVENTS], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "events",
    targetId: id,
    details: `Update agenda: ${title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID agenda tidak valid.", 400);

  const [deleted] = await db.delete(events).where(eq(events.id, id)).returning();
  if (!deleted) return jsonError("Agenda tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.EVENTS], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "events",
    targetId: id,
    details: `Hapus agenda: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

