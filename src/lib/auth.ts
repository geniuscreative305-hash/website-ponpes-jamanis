import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";

export const SESSION_COOKIE_NAME = "ponpes_admin_session";

export type UserRole = "super_admin" | "editor";

export interface SessionUser {
  id: number;
  username: string;
  name: string;
  role: UserRole;
}

export function getAdminSecretPath(): string {
  const raw = process.env.ADMIN_SECRET_PATH || "gerbang-pengelola-jamanis";
  return raw.replace(/^\/+|\/+$/g, "");
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET wajib dikonfigurasi di environment production.");
    }
    return new TextEncoder().encode("dev-only-insecure-secret-change-in-production-2026");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    sub: String(user.id),
    username: user.username,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const id = Number(payload.sub);
    const role = payload.role === "super_admin" ? "super_admin" : "editor";
    if (!id || typeof payload.username !== "string" || typeof payload.name !== "string") {
      return null;
    }
    return {
      id,
      username: payload.username,
      name: payload.name,
      role,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8, // 8 jam
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  if (!isDatabaseConfigured()) return decoded;

  try {
    const [dbUser] = await db
      .select({
        id: users.id,
        username: users.username,
        name: users.name,
        role: users.role,
        isActive: users.isActive,
      })
      .from(users)
      .where(eq(users.id, decoded.id))
      .limit(1);

    if (!dbUser || !dbUser.isActive) {
      return null;
    }

    return {
      id: dbUser.id,
      username: dbUser.username,
      name: dbUser.name,
      role: dbUser.role === "super_admin" ? "super_admin" : "editor",
    };
  } catch {
    return null;
  }
}

export async function requireApiAuth(
  allowedRoles: UserRole[] = ["super_admin", "editor"]
): Promise<{ user: SessionUser } | { error: string; status: number }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Sesi tidak valid atau telah berakhir. Silakan masuk kembali.", status: 401 };
  }
  if (!allowedRoles.includes(user.role)) {
    return { error: "Akses ditolak. Peran Anda tidak memiliki izin untuk aksi ini.", status: 403 };
  }
  return { user };
}

