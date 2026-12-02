import { clearSessionCookie, getCurrentUser } from "@/lib/auth";
import { getClientIp } from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";
import { jsonOk } from "@/lib/api-helpers";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  const ip = getClientIp(request);

  if (user) {
    await recordAuditLog({
      userId: user.id,
      action: "LOGOUT",
      targetTable: "users",
      targetId: user.id,
      details: `Logout oleh ${user.username}`,
      ipAddress: ip,
    });
  }

  await clearSessionCookie();
  return jsonOk({ loggedOut: true });
}

