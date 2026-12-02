import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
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
  const user = await getCurrentUser();

  if (!user) {
    return <AdminLoginForm />;
  }

  return <AdminDashboardShell user={user} adminBasePath={adminBasePath} />;
}

