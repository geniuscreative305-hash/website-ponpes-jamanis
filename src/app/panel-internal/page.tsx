import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPublicSiteSettings } from "@/lib/data";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import AdminDashboardShell from "@/components/admin/AdminDashboardShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Kontrol CMS Pesantren",
  robots: { index: false, follow: false },
};

export default async function PanelInternalPage() {
  const headerStore = await headers();
  const gateVerified = headerStore.get("x-admin-gate") === "verified";
  if (!gateVerified) {
    notFound();
  }

  const adminBasePath = headerStore.get("x-admin-base") || "/";
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getPublicSiteSettings(),
  ]);

  if (!user) {
    return <AdminLoginForm logoUrl={settings.logoUrl} siteName={settings.siteName} />;
  }

  return <AdminDashboardShell user={user} adminBasePath={adminBasePath} />;
}

