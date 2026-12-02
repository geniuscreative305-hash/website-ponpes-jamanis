import { NextResponse } from "next/server";
import { getParigiPrayerTimes } from "@/lib/prayer-times";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getParigiPrayerTimes({ fresh: true });
  return NextResponse.json(
    { ok: true, data },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

