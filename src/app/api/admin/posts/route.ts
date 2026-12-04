import { and, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizeHtmlContent, sanitizePlainText, slugify } from "@/lib/sanitize";
import { deleteBlobIfManaged } from "@/lib/upload";
import { CACHE_TAGS, revalidatePublicTags } from "@/lib/cache";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || "15")));
  const q = String(searchParams.get("q") || "").trim();
  const statusFilter = String(searchParams.get("status") || "").trim();

  const conditions = [];
  if (statusFilter === "published" || statusFilter === "draft") {
    conditions.push(eq(posts.status, statusFilter));
  }
  if (q) {
    const cond = or(ilike(posts.title, `%${q}%`), ilike(posts.category, `%${q}%`));
    if (cond) conditions.push(cond);
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)
    .where(whereClause);

  const items = await db
    .select({
      id: posts.id,
      title: posts.title,
      slugUrl: posts.slugUrl,
      excerpt: posts.excerpt,
      contentHtml: posts.contentHtml,
      thumbnailUrl: posts.thumbnailUrl,
      category: posts.category,
      authorId: posts.authorId,
      authorName: users.name,
      status: posts.status,
      metaTitle: posts.metaTitle,
      metaDescription: posts.metaDescription,
      publishedAt: posts.publishedAt,
      createdAt: posts.createdAt,
    })
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(whereClause)
    .orderBy(desc(posts.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return jsonOk({ items, total: count || 0, page, pageSize });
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

  const title = sanitizePlainText(String(body.title || ""), 220);
  const slugUrl = slugify(String(body.slugUrl || title));
  if (!title || !slugUrl) {
    return jsonError("Judul berita dan slug wajib diisi.", 400);
  }

  const status = body.status === "published" ? "published" : "draft";

  try {
    const [created] = await db
      .insert(posts)
      .values({
        title,
        slugUrl,
        excerpt: sanitizePlainText(String(body.excerpt || ""), 450),
        contentHtml: sanitizeHtmlContent(String(body.contentHtml || "")),
        thumbnailUrl: body.thumbnailUrl ? String(body.thumbnailUrl).trim() : null,
        category: sanitizePlainText(String(body.category || "Berita"), 60),
        authorId: auth.user.id,
        status,
        metaTitle: body.metaTitle ? sanitizePlainText(String(body.metaTitle), 180) : null,
        metaDescription: body.metaDescription
          ? sanitizePlainText(String(body.metaDescription), 350)
          : null,
        publishedAt: status === "published" ? new Date() : null,
      })
      .returning();

    revalidatePublicTags([CACHE_TAGS.POSTS], ["/", "/berita", `/berita/${slugUrl}`]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "CREATE",
      targetTable: "posts",
      targetId: created.id,
      details: `Buat berita (${status}): ${title}`,
      ipAddress: getClientIp(request),
    });

    return jsonOk(created, 201);
  } catch (err) {
    return jsonError(`Gagal membuat berita (pastikan slug unik): ${(err as Error).message}`, 400);
  }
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
  if (!id) return jsonError("ID berita tidak valid.", 400);

  const [existing] = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  if (!existing) return jsonError("Berita tidak ditemukan.", 404);

  const title = sanitizePlainText(String(body.title || existing.title), 220);
  const slugUrl = slugify(String(body.slugUrl || existing.slugUrl));
  const status = body.status === "published" ? "published" : "draft";
  const nextThumb = body.thumbnailUrl ? String(body.thumbnailUrl).trim() : null;

  if (existing.thumbnailUrl && existing.thumbnailUrl !== nextThumb) {
    await deleteBlobIfManaged(existing.thumbnailUrl);
  }

  const [updated] = await db
    .update(posts)
    .set({
      title,
      slugUrl,
      excerpt: sanitizePlainText(String(body.excerpt || ""), 450),
      contentHtml: sanitizeHtmlContent(String(body.contentHtml || "")),
      thumbnailUrl: nextThumb,
      category: sanitizePlainText(String(body.category || "Berita"), 60),
      status,
      metaTitle: body.metaTitle ? sanitizePlainText(String(body.metaTitle), 180) : null,
      metaDescription: body.metaDescription
        ? sanitizePlainText(String(body.metaDescription), 350)
        : null,
      publishedAt:
        status === "published" ? existing.publishedAt || new Date() : existing.publishedAt,
    })
    .where(eq(posts.id, id))
    .returning();

  revalidatePublicTags(
    [CACHE_TAGS.POSTS],
    ["/", "/berita", `/berita/${existing.slugUrl}`, `/berita/${slugUrl}`]
  );
  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "posts",
    targetId: id,
    details: `Update berita (${status}): ${title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID berita tidak valid.", 400);

  const [deleted] = await db.delete(posts).where(eq(posts.id, id)).returning();
  if (!deleted) return jsonError("Berita tidak ditemukan.", 404);

  if (deleted.thumbnailUrl) {
    await deleteBlobIfManaged(deleted.thumbnailUrl);
  }

  revalidatePublicTags([CACHE_TAGS.POSTS], ["/", "/berita", `/berita/${deleted.slugUrl}`]);
  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "posts",
    targetId: id,
    details: `Hapus berita: ${deleted.title}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(["super_admin", "editor"]);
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
    return jsonError("Pilih minimal 1 berita terlebih dahulu.", 400);
  }

  if (action === "publish" || action === "draft") {
    const nextStatus = action === "publish" ? "published" : "draft";
    await db
      .update(posts)
      .set({
        status: nextStatus,
        publishedAt: nextStatus === "published" ? new Date() : undefined,
      })
      .where(inArray(posts.id, ids));

    revalidatePublicTags([CACHE_TAGS.POSTS], ["/", "/berita"]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "BULK_STATUS",
      targetTable: "posts",
      targetId: ids.join(","),
      details: `Ubah status ${ids.length} berita menjadi ${nextStatus}`,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ updated: ids.length, status: nextStatus });
  }

  if (action === "delete") {
    const deletedRows = await db
      .delete(posts)
      .where(inArray(posts.id, ids))
      .returning({ id: posts.id, thumbnailUrl: posts.thumbnailUrl });

    for (const row of deletedRows) {
      if (row.thumbnailUrl) await deleteBlobIfManaged(row.thumbnailUrl);
    }

    revalidatePublicTags([CACHE_TAGS.POSTS], ["/", "/berita"]);
    await recordAuditLog({
      userId: auth.user.id,
      action: "BULK_DELETE",
      targetTable: "posts",
      targetId: ids.join(","),
      details: `Hapus massal ${deletedRows.length} berita`,
      ipAddress: getClientIp(request),
    });
    return jsonOk({ deleted: deletedRows.length });
  }

  return jsonError("Aksi massal tidak dikenali.", 400);
}

