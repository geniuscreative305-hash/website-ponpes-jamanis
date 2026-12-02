import type { MetadataRoute } from "next";
import { getAdminSecretPath } from "@/lib/auth";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id").replace(
    /\/+$/,
    ""
  );
  const secretAdminPath = getAdminSecretPath();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", `/${secretAdminPath}`, `/${secretAdminPath}/`, "/admin", "/login", "/wp-admin"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

