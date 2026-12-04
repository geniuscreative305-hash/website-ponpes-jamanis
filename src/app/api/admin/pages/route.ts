import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { normalizePageSlug, sanitizeHtmlContent, sanitizePlainText, slugify } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db.select().from(pages).orderBy(desc(pages.updatedAt));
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
  const rawSlug = String(body.slugUrl || "").trim();
  const slugUrl = normalizePageSlug(rawSlug || slugify(title));

  if (!title || !slugUrl) {
    return jsonError("Judul dan slug halaman wajib diisi.", 400);
  }

  const contentHtml = sanitizeHtmlContent(String(body.contentHtml || ""));

  try {
    const [created] = await db
      .insert(pages)
      .values({
        title,
        slugUrl,
        contentHtml,
        heroImageUrl: body.heroImageUrl ? String(body.heroImageUrl).trim() : null,
        metaTitle: body.metaTitle ? sanitizePlainText(String(body.metaTitle), 180) : null,
        metaDescription: body.metaDescription
          ? sanitizePlainText(String(body.metaDescription), 350)
          : null,
        isPublished: body.isPublished !== false,
        updatedAt: new Date(),
      })
      .returning();

    revalidatePublicTags([CACHE_TAGS.PAGES], ["/", `/${slugUrl}`]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "CREATE",
      targetTable: "pages",
      targetId: created.id,
      details: `Buat halaman /${slugUrl}`,
      ipAddress: getClientIp(request),
    });

    return jsonOk(created, 201);
  } catch (err) {
    return jsonError(`Gagal menyimpan halaman (pastikan slug unik): ${(err as Error).message}`, 400);
  }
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
  if (!id) return jsonError("ID halaman tidak valid.", 400);

  const [existing] = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
  if (!existing) return jsonError("Halaman tidak ditemukan.", 404);

  const title = sanitizePlainText(String(body.title || existing.title), 180);
  const slugUrl = normalizePageSlug(String(body.slugUrl || existing.slugUrl));
  const contentHtml = sanitizeHtmlContent(String(body.contentHtml || ""));
  const nextHero = body.heroImageUrl ? String(body.heroImageUrl).trim() : null;

  if (existing.heroImageUrl && existing.heroImageUrl !== nextHero) {
    await deleteBlobIfManaged(existing.heroImageUrl);
  }

  const [updated] = await db
    .update(pages)
    .set({
      title,
      slugUrl,
      contentHtml,
      heroImageUrl: nextHero,
      metaTitle: body.metaTitle ? sanitizePlainText(String(body.metaTitle), 180) : null,
      metaDescription: body.metaDescription
        ? sanitizePlainText(String(body.metaDescription), 350)
        : null,
      isPublished: body.isPublished !== false,
      updatedAt: new Date(),
    })
    .where(eq(pages.id, id))
    .returning();

  revalidatePublicTags([CACHE_TAGS.PAGES], ["/", `/${existing.slugUrl}`, `/${slugUrl}`]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "pages",
    targetId: id,
    details: `Update halaman /${slugUrl}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID halaman tidak valid.", 400);

  const [deleted] = await db.delete(pages).where(eq(pages.id, id)).returning();
  if (!deleted) return jsonError("Halaman tidak ditemukan.", 404);

  if (deleted.heroImageUrl) {
    await deleteBlobIfManaged(deleted.heroImageUrl);
  }

  revalidatePublicTags([CACHE_TAGS.PAGES], ["/", `/${deleted.slugUrl}`]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "pages",
    targetId: id,
    details: `Hapus halaman /${deleted.slugUrl}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  let body: { ids?: unknown[]; action?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload tidak valid.", 400);
  }

  const ids = Array.isArray(body.ids)
    ? body.ids.map(parsePositiveId).filter((v): v is number => v !== null)
    : [];
  const action = String(body.action || "");

  if (ids.length === 0) {
    return jsonError("Pilih minimal 1 halaman terlebih dahulu.", 400);
  }

  if (action === "publish" || action === "draft") {
    const isPublished = action === "publish";
    await db
      .update(pages)
      .set({ isPublished, updatedAt: new Date() })
      .where(inArray(pages.id, ids));

    revalidatePublicTags([CACHE_TAGS.PAGES], ["/"]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "BULK_STATUS",
      targetTable: "pages",
      targetId: ids.join(","),
      details: `Ubah status ${ids.length} halaman menjadi ${isPublished ? "Terbit" : "Draft"}`,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ updated: ids.length, isPublished });
  }

  if (action === "delete") {
    const deletedRows = await db
      .delete(pages)
      .where(inArray(pages.id, ids))
      .returning({ id: pages.id, heroImageUrl: pages.heroImageUrl });

    for (const row of deletedRows) {
      if (row.heroImageUrl) await deleteBlobIfManaged(row.heroImageUrl);
    }

    revalidatePublicTags([CACHE_TAGS.PAGES], ["/"]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "BULK_DELETE",
      targetTable: "pages",
      targetId: ids.join(","),
      details: `Hapus massal ${deletedRows.length} halaman`,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ deleted: deletedRows.length });
  }

  return jsonError("Aksi massal tidak dikenali.", 400);
}

