import { NextRequest, NextResponse } from "next/server";
import { db, isDatabaseConfigured } from "@/db";
import { blockedIps, honeypotLogs } from "@/db/schema";

const HONEYPOT_TRAP_PATHS = [
  "/admin",
  "/login",
  "/register",
  "/signup",
  "/wp-admin",
  "/wp-login.php",
  "/phpmyadmin",
  "/pma",
  "/.env",
  "/.git",
  "/xmlrpc.php",
  "/panel-internal",
];

// Cache ringan 60 detik untuk daftar IP terblokir agar tidak membebani request publik
let cachedBlockedSet: Set<string> = new Set();
let cacheExpiresAt = 0;

async function isIpPermanentlyBlocked(ip: string): Promise<boolean> {
  if (!ip || ip === "unknown" || !isDatabaseConfigured()) return false;
  const now = Date.now();
  if (now > cacheExpiresAt) {
    try {
      const rows = await db.select({ ipAddress: blockedIps.ipAddress }).from(blockedIps);
      cachedBlockedSet = new Set(rows.map((r) => r.ipAddress));
      cacheExpiresAt = now + 60_000;
    } catch {
      cacheExpiresAt = now + 15_000;
    }
  }
  return cachedBlockedSet.has(ip);
}

function extractClientIp(request: NextRequest): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim().slice(0, 64);
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim().slice(0, 64);
  return "unknown";
}

function classifyAttack(pathname: string, query: string): string {
  const full = `${pathname}${query}`.toLowerCase();
  if (full.includes(".env") || full.includes(".git")) return "Sensitive File Probe";
  if (full.includes("phpmyadmin") || full.includes("pma")) return "Database Admin Probe";
  if (full.includes("wp-")) return "WordPress Exploit Scan";
  if (full.includes("union") || full.includes("select")) return "SQLi Attempt";
  return "Admin Honeypot Probe";
}

async function logHoneypotHit(request: NextRequest, ip: string, trapPath: string) {
  if (!isDatabaseConfigured()) return;
  try {
    const userAgent = (request.headers.get("user-agent") || "").slice(0, 300);
    const query = request.nextUrl.search || "";
    const attackType = classifyAttack(trapPath, query);
    const payload = `${request.method} ${trapPath}${query}`.slice(0, 500);
    const blocked = cachedBlockedSet.has(ip);

    await db.insert(honeypotLogs).values({
      ipAddress: ip,
      userAgent,
      trapEndpoint: trapPath,
      attackType,
      payload,
      isBlocked: blocked,
      isRead: false,
    });
  } catch {
    // Jangan pernah gagalkan respons jika tabel belum dimigrasi
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const ip = extractClientIp(request);
  const secretPath = (process.env.ADMIN_SECRET_PATH || "gerbang-pengelola-jamanis").replace(
    /^\/+|\/+$/g,
    ""
  );

  // 1. Cek blokir IP permanen (kecuali aset statis yang sudah disaring matcher)
  if (await isIpPermanentlyBlocked(ip)) {
    return NextResponse.json(
      { ok: false, error: "Akses ditolak. Alamat IP Anda diblokir oleh sistem keamanan." },
      { status: 403 }
    );
  }

  // 2. Jebakan Honeypot & blokir jalur scanner umum dengan 404 Not Found
  for (const trap of HONEYPOT_TRAP_PATHS) {
    if (pathname === trap || pathname.startsWith(`${trap}/`)) {
      if (trap !== "/panel-internal") {
        await logHoneypotHit(request, ip, pathname);
      }
      return NextResponse.rewrite(new URL("/__not_found_404", request.url));
    }
  }

  // 3. Izinkan jalur rahasia admin menuju panel internal
  const secretPrefix = `/${secretPath}`;
  if (pathname === secretPrefix || pathname.startsWith(`${secretPrefix}/`)) {
    const remainder = pathname.slice(secretPrefix.length);
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-admin-gate", "verified");
    requestHeaders.set("x-admin-base", secretPrefix);

    return NextResponse.rewrite(new URL(`/panel-internal${remainder}`, request.url), {
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|images/|docs/|sitemap.xml|robots.txt).*)",
  ],
};
