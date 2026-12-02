import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import { signSessionToken, setSessionCookie } from "@/lib/auth";
import {
  checkLoginRateLimit,
  getClientIp,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return jsonError(
      "Database Neon belum dikonfigurasi (DATABASE_URL). Jalankan Safe Migrate terlebih dahulu.",
      503
    );
  }

  const ip = getClientIp(request);
  const limitStatus = await checkLoginRateLimit(ip);
  if (limitStatus.blocked) {
    return jsonError(
      `Terlalu banyak percobaan login gagal. IP diblokir sementara selama ${limitStatus.remainingMinutes} menit.`,
      429
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return jsonError("Payload JSON tidak valid.", 400);
  }

  const username = String(body.username || "").trim();
  const password = String(body.password || "");

  if (!username || !password) {
    return jsonError("Username dan password wajib diisi.", 400);
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!user || !user.isActive) {
    const failed = await recordFailedLogin(ip);
    return jsonError(
      failed.blocked
        ? "Terlalu banyak percobaan gagal. Akses login diblokir 15 menit."
        : `Username atau password salah. Sisa percobaan: ${failed.attemptsLeft}.`,
      401
    );
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    const failed = await recordFailedLogin(ip);
    return jsonError(
      failed.blocked
        ? "Terlalu banyak percobaan gagal. Akses login diblokir 15 menit."
        : `Username atau password salah. Sisa percobaan: ${failed.attemptsLeft}.`,
      401
    );
  }

  await resetLoginRateLimit(ip);

  const sessionUser = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: (user.role === "super_admin" ? "super_admin" : "editor") as
      | "super_admin"
      | "editor",
  };

  const token = await signSessionToken(sessionUser);
  await setSessionCookie(token);

  await recordAuditLog({
    userId: user.id,
    action: "LOGIN_SUCCESS",
    targetTable: "users",
    targetId: user.id,
    details: `Login berhasil oleh ${user.username}`,
    ipAddress: ip,
  });

  return jsonOk({ user: sessionUser });
}

