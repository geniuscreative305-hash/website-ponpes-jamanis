import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { navigationMenus } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db
    .select()
    .from(navigationMenus)
    .orderBy(asc(navigationMenus.sortOrder), asc(navigationMenus.id));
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

  const label = sanitizePlainText(String(body.label || ""), 80);
  const slugOrUrl = String(body.slugOrUrl || "").trim();
  if (!label || !slugOrUrl) {
    return jsonError("Label dan tautan/slug menu wajib diisi.", 400);
  }

  const parentId = body.parentId ? parsePositiveId(body.parentId) : null;

  const [created] = await db
    .insert(navigationMenus)
    .values({
      label,
      urlType: body.urlType === "external" ? "external" : "internal",
      slugOrUrl,
      parentId,
      sortOrder: Number(body.sortOrder) || 0,
      openNewTab: Boolean(body.openNewTab),
      isVisible: body.isVisible !== false,
    })
    .returning();

  revalidatePublicTags([CACHE_TAGS.MENUS], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "CREATE",
    targetTable: "navigation_menus",
    targetId: created.id,
    details: `Tambah menu: ${label}`,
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
  if (!id) return jsonError("ID menu tidak valid.", 400);

  const label = sanitizePlainText(String(body.label || ""), 80);
  const slugOrUrl = String(body.slugOrUrl || "").trim();
  if (!label || !slugOrUrl) {
    return jsonError("Label dan tautan menu wajib diisi.", 400);
  }

  const parentId = body.parentId ? parsePositiveId(body.parentId) : null;
  if (parentId === id) {
    return jsonError("Menu tidak bisa menjadi induk dirinya sendiri.", 400);
  }

  const [updated] = await db
    .update(navigationMenus)
    .set({
      label,
      urlType: body.urlType === "external" ? "external" : "internal",
      slugOrUrl,
      parentId,
      sortOrder: Number(body.sortOrder) || 0,
      openNewTab: Boolean(body.openNewTab),
      isVisible: body.isVisible !== false,
    })
    .where(eq(navigationMenus.id, id))
    .returning();

  if (!updated) return jsonError("Menu tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.MENUS], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "navigation_menus",
    targetId: id,
    details: `Edit menu: ${label}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID menu tidak valid.", 400);

  const [deleted] = await db
    .delete(navigationMenus)
    .where(eq(navigationMenus.id, id))
    .returning();

  if (!deleted) return jsonError("Menu tidak ditemukan.", 404);

  revalidatePublicTags([CACHE_TAGS.MENUS], ["/"]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "navigation_menus",
    targetId: id,
    details: `Hapus menu: ${deleted.label}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

