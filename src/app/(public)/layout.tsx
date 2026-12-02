import React from "react";
import PublicHeader from "@/components/public/PublicHeader";
import PublicFooter from "@/components/public/PublicFooter";
import { getPublicNavigationMenus, getPublicSiteSettings } from "@/lib/data";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, menus] = await Promise.all([
    getPublicSiteSettings(),
    getPublicNavigationMenus(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <PublicHeader settings={settings} menus={menus} />
      <main className="flex-1">{children}</main>
      <PublicFooter settings={settings} />
    </div>
  );
}

