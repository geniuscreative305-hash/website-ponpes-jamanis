import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  asatidz,
  documents,
  events,
  heroSlides,
  honeypotLogs,
  institutions,
  posts,
  routineSchedules,
} from "@/db/schema";
import { requireApiAuth } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireApiAuth(["super_admin", "editor"]);
  if ("error" in auth) return jsonError(auth.error, auth.status);

  const [
    postRow,
    eventRow,
    scheduleRow,
    instRow,
    asatidzRow,
    docRow,
    heroRow,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` }).from(posts),
    db.select({ count: sql<number>`count(*)::int` }).from(events),
    db.select({ count: sql<number>`count(*)::int` }).from(routineSchedules),
    db.select({ count: sql<number>`count(*)::int` }).from(institutions),
    db.select({ count: sql<number>`count(*)::int` }).from(asatidz),
    db.select({ count: sql<number>`count(*)::int` }).from(documents),
    db.select({ count: sql<number>`count(*)::int` }).from(heroSlides).catch(() => [{ count: 0 }]),
  ]);

  let unreadSecurityCount = 0;
  if (auth.user.role === "super_admin") {
    try {
      const [unreadRow] = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(honeypotLogs)
        .where(eq(honeypotLogs.isRead, false));
      unreadSecurityCount = unreadRow?.count || 0;
    } catch {
      unreadSecurityCount = 0;
    }
  }

  return jsonOk({
    postsCount: postRow[0]?.count || 0,
    eventsCount: eventRow[0]?.count || 0,
    schedulesCount: scheduleRow[0]?.count || 0,
    institutionsCount: instRow[0]?.count || 0,
    asatidzCount: asatidzRow[0]?.count || 0,
    documentsCount: docRow[0]?.count || 0,
    heroSlidesCount: heroRow[0]?.count || 0,
    unreadSecurityCount,
  });
}

