import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  SITE_SETTINGS: "site-settings",
  HERO_SLIDES: "hero-slides",
  MENUS: "navigation-menus",
  PAGES: "pages",
  INSTITUTIONS: "institutions",
  POSTS: "posts",
  EVENTS: "events",
  SCHEDULES: "routine-schedules",
  ASATIDZ: "asatidz",
  GALLERIES: "galleries",
  DOCUMENTS: "documents",
} as const;

export function revalidatePublicTags(tags: string[], paths: string[] = ["/"]) {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 });
    } catch {
      // Ignore outside request context
    }
  }
  try {
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside request context
  }
  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Ignore outside request context
    }
  }
  try {
    revalidatePath("/sitemap.xml");
  } catch {
    // Ignore
  }
}
