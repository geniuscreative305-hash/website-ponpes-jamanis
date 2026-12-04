import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { blockedIps, honeypotLogs } from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk, parsePositiveId } from "@/lib/api-helpers";
import { sanitizePlainText } from "@/lib/sanitize";
import { recordAuditLog } from "@/lib/audit";
import { getClientIp } from "@/lib/rate-limit";

export async function GET() {
  const auth = await requireApiAuth(["super_admin"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  try {
    const [logs, blocked, unreadRow] = await Promise.all([
      db.select().from(honeypotLogs).orderBy(desc(honeypotLogs.createdAt)).limit(100),
      db.select().from(blockedIps).orderBy(desc(blockedIps.createdAt)),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(honeypotLogs)
        .where(eq(honeypotLogs.isRead, false)),
    ]);

    return jsonOk({
      honeypotLogs: logs,
      blockedIps: blocked,
      unreadCount: unreadRow[0]?.count || 0,
    });
  } catch (err) {
    return jsonError(
      `Tabel keamanan belum dimigrasi (${(err as Error).message}). Jalankan migration_ponpes_v2.sql.`,
      500
    );
  }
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

  const action = String(body.action || "");

  if (action === "mark_all_read") {
    await db.update(honeypotLogs).set({ isRead: true }).where(eq(honeypotLogs.isRead, false));
    return jsonOk({ markedAllRead: true });
  }

  if (action === "mark_read") {
    const id = parsePositiveId(body.id);
    if (!id) return jsonError("ID log tidak valid.", 400);
    await db.update(honeypotLogs).set({ isRead: true }).where(eq(honeypotLogs.id, id));
    return jsonOk({ id, isRead: true });
  }

  if (action === "block_ip") {
    const ipAddress = sanitizePlainText(String(body.ipAddress || ""), 64);
    if (!ipAddress || ipAddress === "unknown") {
      return jsonError("Alamat IP tidak valid untuk diblokir.", 400);
    }

    const reason = sanitizePlainText(
      String(body.reason || "Diblokir dari Log Keamanan CMS"),
      250
    );

    await db
      .insert(blockedIps)
      .values({
        ipAddress,
        reason,
        blockedBy: auth.user.id,
      })
      .onConflictDoNothing({ target: blockedIps.ipAddress });

    await db
      .update(honeypotLogs)
      .set({ isBlocked: true, isRead: true })
      .where(eq(honeypotLogs.ipAddress, ipAddress));

    await recordAuditLog({
      userId: auth.user.id,
      action: "BLOCK_IP",
      targetTable: "blocked_ips",
      targetId: ipAddress,
      details: `Blokir permanen IP ${ipAddress}: ${reason}`,
      ipAddress: getClientIp(request),
    });

    return jsonOk({ ipAddress, blocked: true });
  }

  if (action === "unblock_ip") {
    const ipAddress = sanitizePlainText(String(body.ipAddress || ""), 64);
    if (!ipAddress) return jsonError("Alamat IP wajib diisi.", 400);

    await db.delete(blockedIps).where(eq(blockedIps.ipAddress, ipAddress));
    await db
      .update(honeypotLogs)
      .set({ isBlocked: false })
      .where(eq(honeypotLogs.ipAddress, ipAddress));

    await recordAuditLog({
      userId: auth.user.id,
      action: "UNBLOCK_IP",
      targetTable: "blocked_ips",
      targetId: ipAddress,
      details: `Buka blokir IP ${ipAddress}`,
      ipAddress: getClientIp(request),
    });

    return jsonOk({ ipAddress, blocked: false });
  }

  return jsonError("Aksi keamanan tidak dikenali.", 400);
}

