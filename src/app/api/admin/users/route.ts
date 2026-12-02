import bcrypt from "bcryptjs";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      username: users.username,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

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

  const name = sanitizePlainText(String(body.name || ""), 120);
  const username = String(body.username || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, "");
  const password = String(body.password || "");
  const role = body.role === "super_admin" ? "super_admin" : "editor";

  if (!name || !username || password.length < 8) {
    return jsonError("Nama, username, dan password (minimal 8 karakter) wajib diisi.", 400);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [created] = await db
      .insert(users)
      .values({
        name,
        username,
        passwordHash,
        role,
        isActive: body.isActive !== false,
      })
      .returning({
        id: users.id,
        name: users.name,
        username: users.username,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      });

    await recordAuditLog({
      userId: auth.user.id,
      action: "CREATE",
      targetTable: "users",
      targetId: created.id,
      details: `Tambah user ${username} (${role})`,
      ipAddress: getClientIp(request),
    });

    return jsonOk(created, 201);
  } catch {
    return jsonError("Username sudah digunakan. Pilih username lain.", 400);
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
  if (!id) return jsonError("ID pengguna tidak valid.", 400);

  const [existing] = await db.select().from(users).where(eq(users.id, id)).limit(1);
  if (!existing) return jsonError("Pengguna tidak ditemukan.", 404);

  const nextRole = body.role === "super_admin" ? "super_admin" : "editor";
  const nextActive = body.isActive !== false;

  if (id === auth.user.id && !nextActive) {
    return jsonError("Anda tidak dapat menonaktifkan akun Anda sendiri.", 400);
  }

  const updatePayload: {
    name: string;
    role: string;
    isActive: boolean;
    passwordHash?: string;
  } = {
    name: sanitizePlainText(String(body.name || existing.name), 120),
    role: nextRole,
    isActive: nextActive,
  };

  const newPassword = String(body.password || "");
  if (newPassword) {
    if (newPassword.length < 8) {
      return jsonError("Password baru minimal 8 karakter.", 400);
    }
    updatePayload.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  const [updated] = await db
    .update(users)
    .set(updatePayload)
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      name: users.name,
      username: users.username,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
    });

  await recordAuditLog({
    userId: auth.user.id,
    action: "UPDATE",
    targetTable: "users",
    targetId: id,
    details: `Update user ${updated.username} (${updated.role})`,
    ipAddress: getClientIp(request),
  });

  return jsonOk(updated);
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const id = parsePositiveId(searchParams.get("id"));
  if (!id) return jsonError("ID pengguna tidak valid.", 400);

  if (id === auth.user.id) {
    return jsonError("Tidak dapat menghapus akun yang sedang login.", 400);
  }

  const [deleted] = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning({ id: users.id, username: users.username });

  if (!deleted) return jsonError("Pengguna tidak ditemukan.", 404);

  await recordAuditLog({
    userId: auth.user.id,
    action: "DELETE",
    targetTable: "users",
    targetId: id,
    details: `Hapus user ${deleted.username}`,
    ipAddress: getClientIp(request),
  });

  return jsonOk({ deletedId: id });
}

