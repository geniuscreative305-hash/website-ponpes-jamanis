import { NextRequest, NextResponse } from "next/server";

const BLOCKED_SCANNER_PATHS = [
  "/admin",
  "/login",
  "/register",
  "/signup",
  "/wp-admin",
  "/wp-login.php",
  "/panel-internal",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secretPath = (process.env.ADMIN_SECRET_PATH || "gerbang-pengelola-jamanis").replace(
    /^\/+|\/+$/g,
    ""
  );

  // Blokir rute pemindai bot standar dengan 404 Not Found
  for (const blocked of BLOCKED_SCANNER_PATHS) {
    if (pathname === blocked || pathname.startsWith(`${blocked}/`)) {
      return NextResponse.rewrite(new URL("/__not-found-404", request.url));
    }
  }

  // Izinkan jalur rahasia admin menuju panel internal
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

