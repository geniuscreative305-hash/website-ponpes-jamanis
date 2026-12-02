import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { routineSchedules } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db
    .select()
    .from(routineSchedules)
    .orderBy(asc(routineSchedules.sortOrder), asc(routineSchedules.id));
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
  const dayOfWeek = sanitizePlainText(String(body.dayOfWeek || ""), 80);
  const timeRange = sanitizePlainText(String(body.timeRange || ""), 80);
  const kitabOrTopic = sanitizePlainText(String(body.kitabOrTopic || ""), 180);

  if (!title || !dayOfWeek || !timeRange) {
    return jsonError("Judul pengajian, hari, dan jam wajib diisi.", 400);
  }

  const [created] = await db
    .insert(routineSchedules)
    .values({
      title,
      dayOfWeek,
      timeRange,
      kitabOrTopic,
      ustadzName: sanitizePlainText(String(body.ustadzName || ""), 140),
      location: sanitizePlainText(String(body.location || ""), 140),
      sortOrder: Number(body.sortOrder) || 0,
      isActive: body.isActive !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.SCHEDULES], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "routine_schedules",
    targetId: created.id,
    details: `Tambah jadwal rutin: ${title}`,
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
  if (!id) return jsonError("ID jadwal tidak valid.", 400);

  const [updated] = await db
    .update(routineSchedules)
    .set({
      title: sanitizePlainText(String(body.title || ""), 180),
      dayOfWeek: sanitizePlainText(String(body.dayOfWeek || ""), 80),
      timeRange: sanitizePlainText(String(body.timeRange || ""), 80),
      kitabOrTopic: sanitizePlainText(String(body.kitabOrTopic || ""), 180),
      ustadzName: sanitizePlainText(String(body.ustadzName || ""), 140),
      location: sanitizePlainText(String(body.location || ""), 140),
      sortOrder: Number(body.sortOrder) || 0,
      isActive: body.isActive !== false,
    })
    .where(eq(routineSchedules.id, id))
    .returning();

  if (!updated) return jsonError("Jadwal rutin tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.SCHEDULES], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "routine_schedules",
    targetId: id,
    details: `Update jadwal rutin: ${updated.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID jadwal tidak valid.", 400);

  const [deleted] = await db
    .delete(routineSchedules)
    .where(eq(routineSchedules.id, id))
    .returning();
  if (!deleted) return jsonError("Jadwal rutin tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.SCHEDULES], ["/", "/agenda"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "routine_schedules",
    targetId: id,
    details: `Hapus jadwal rutin: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

