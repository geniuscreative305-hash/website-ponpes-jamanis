import { getCurrentUser } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("Belum login.", 401);
  }
  return jsonOk({ user });
}

