import React from "react";
import PublicHeader from "@/components/public/PublicHeader";
import PublicFooter from "@/components/public/PublicFooter";
import { getPublicNavigationMenus, getPublicSiteSettings } from "@/lib/data";
import { sanitizeCustomCss } from "@/lib/sanitize";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menus] = await Promise.all([
    getPublicSiteSettings(),
    getPublicNavigationMenus(),
  ]);

  const safeCustomCss = settings.customCss ? sanitizeCustomCss(settings.customCss) : "";

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {safeCustomCss && (
        <style id="ponpes-custom-css" dangerouslySetInnerHTML={{ __html: safeCustomCss }} />
      )}
      <PublicHeader settings={settings} menus={menus} />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
    </div>
  );
}

