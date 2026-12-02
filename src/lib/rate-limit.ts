import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { loginAttempts } from "@/db/schema";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 menit

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim().slice(0, 64);
  }
  return "unknown";
}

export async function checkLoginRateLimit(
  ipAddress: string
): Promise<{ blocked: boolean; remainingMinutes: number }> {
  if (!isDatabaseConfigured()) {
    return { blocked: false, remainingMinutes: 0 };
  }

  const [record] = await db
    .select()
    .from(loginAttempts)
    .where(eq(loginAttempts.ipAddress, ipAddress))
    .limit(1);

  if (!record || !record.lockedUntil) {
    return { blocked: false, remainingMinutes: 0 };
  }

  const now = Date.now();
  const lockTime = record.lockedUntil.getTime();
  if (lockTime > now) {
    const remainingMinutes = Math.ceil((lockTime - now) / 60000);
    return { blocked: true, remainingMinutes };
  }

  return { blocked: false, remainingMinutes: 0 };
}

export async function recordFailedLogin(ipAddress: string): Promise<{
  blocked: boolean;
  attemptsLeft: number;
  remainingMinutes: number;
}> {
  if (!isDatabaseConfigured()) {
    return { blocked: false, attemptsLeft: MAX_FAILED_ATTEMPTS - 1, remainingMinutes: 0 };
  }

  const now = new Date();
  const [existing] = await db
    .select()
    .from(loginAttempts)
    .where(eq(loginAttempts.ipAddress, ipAddress))
    .limit(1);

  if (!existing) {
    await db.insert(loginAttempts).values({
      ipAddress,
      failedCount: 1,
      lockedUntil: null,
      lastAttemptAt: now,
    });
    return { blocked: false, attemptsLeft: MAX_FAILED_ATTEMPTS - 1, remainingMinutes: 0 };
  }

  const isExpiredLock =
    existing.lockedUntil && existing.lockedUntil.getTime() <= now.getTime();
  const isStaleWindow = now.getTime() - existing.lastAttemptAt.getTime() > LOCK_DURATION_MS;

  const nextCount = isExpiredLock || isStaleWindow ? 1 : existing.failedCount + 1;
  const shouldLock = nextCount >= MAX_FAILED_ATTEMPTS;
  const lockedUntil = shouldLock ? new Date(now.getTime() + LOCK_DURATION_MS) : null;

  await db
    .update(loginAttempts)
    .set({
      failedCount: nextCount,
      lockedUntil,
      lastAttemptAt: now,
    })
    .where(eq(loginAttempts.id, existing.id));

  return {
    blocked: shouldLock,
    attemptsLeft: Math.max(0, MAX_FAILED_ATTEMPTS - nextCount),
    remainingMinutes: shouldLock ? 15 : 0,
  };
}

export async function resetLoginRateLimit(ipAddress: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await db
    .update(loginAttempts)
    .set({
      failedCount: 0,
      lockedUntil: null,
      lastAttemptAt: new Date(),
    })
    .where(eq(loginAttempts.ipAddress, ipAddress));
}

