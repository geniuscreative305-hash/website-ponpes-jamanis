import { db, isDatabaseConfigured } from "@/db";
import { auditLogs } from "@/db/schema";

interface AuditInput {
  userId: number | null;
  action: string;
  targetTable: string;
  targetId: string | number;
  details?: string;
  ipAddress?: string;
}

export async function recordAuditLog(input: AuditInput): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await db.insert(auditLogs).values({
      userId: input.userId,
      action: input.action,
      targetTable: input.targetTable,
      targetId: String(input.targetId),
      details: input.details || "",
      ipAddress: input.ipAddress || "unknown",
    });
  } catch (err) {
    console.error("Gagal mencatat audit_log:", err);
  }
}

