import type { MetadataRoute } from "next";
import { getSitemapRecords } from "@/lib/data";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id").replace(
    /\/+$/,
    ""
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/berita`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/agenda`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/asatidz`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/info-psb`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/unduhan`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
  ];

  const records = await getSitemapRecords();

  const pageRoutes: MetadataRoute.Sitemap = records.pages.map((p) => ({
    url: `${baseUrl}/${p.slugUrl}`,
    lastModified: p.updatedAt || new Date(),
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const instRoutes: MetadataRoute.Sitemap = records.institutions.map((inst) => ({
    url: `${baseUrl}/pendidikan/${inst.slugUrl}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const postRoutes: MetadataRoute.Sitemap = records.posts.map((post) => ({
    url: `${baseUrl}/berita/${post.slugUrl}`,
    lastModified: post.publishedAt || new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...instRoutes, ...postRoutes, ...pageRoutes];
}

