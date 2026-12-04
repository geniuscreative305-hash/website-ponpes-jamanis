"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  Activity,
  BookOpen,
  Calendar,
  Clock,
  Code2,
  DatabaseBackup,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  ListTree,
  LogOut,
  Menu,
  Newspaper,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import type { NavMenuRecord, SiteSettingsRecord } from "./SettingsAndMenusManager";

const TabLoader = () => (
  <div className="animate-pulse space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
    <div className="h-6 w-48 rounded bg-slate-200" />
    <div className="h-32 rounded-xl bg-slate-100" />
  </div>
);

const PostsManager = dynamic(
  () => import("./EditorialManager").then((m) => m.PostsManager),
  { loading: TabLoader }
);
const EventsManager = dynamic(
  () => import("./EditorialManager").then((m) => m.EventsManager),
  { loading: TabLoader }
);
const SchedulesManager = dynamic(
  () => import("./EditorialManager").then((m) => m.SchedulesManager),
  { loading: TabLoader }
);
const GalleriesManager = dynamic(
  () => import("./EditorialManager").then((m) => m.GalleriesManager),
  { loading: TabLoader }
);
const HeroSlidesManager = dynamic(() => import("./HeroSlidesManager"), {
  loading: TabLoader,
});
const PagesManager = dynamic(
  () => import("./ContentAndAcademicManager").then((m) => m.PagesManager),
  { loading: TabLoader }
);
const InstitutionsManager = dynamic(
  () => import("./ContentAndAcademicManager").then((m) => m.InstitutionsManager),
  { loading: TabLoader }
);
const AsatidzManager = dynamic(
  () => import("./ContentAndAcademicManager").then((m) => m.AsatidzManager),
  { loading: TabLoader }
);
const DocumentsManager = dynamic(
  () => import("./ContentAndAcademicManager").then((m) => m.DocumentsManager),
  { loading: TabLoader }
);
const MenusManager = dynamic(
  () => import("./SettingsAndMenusManager").then((m) => m.MenusManager),
  { loading: TabLoader }
);
const SiteSettingsManager = dynamic(
  () => import("./SettingsAndMenusManager").then((m) => m.SiteSettingsManager),
  { loading: TabLoader }
);
const SimpleCssManager = dynamic(
  () => import("./SimpleCssAndBackupManager").then((m) => m.SimpleCssManager),
  { loading: TabLoader }
);
const BackupRestoreManager = dynamic(
  () => import("./SimpleCssAndBackupManager").then((m) => m.BackupRestoreManager),
  { loading: TabLoader }
);
const UsersManager = dynamic(
  () => import("./SystemManager").then((m) => m.UsersManager),
  { loading: TabLoader }
);
const AuditLogsViewer = dynamic(
  () => import("./SystemManager").then((m) => m.AuditLogsViewer),
  { loading: TabLoader }
);

type TabKey =
  | "overview"
  | "posts"
  | "events"
  | "schedules"
  | "galleries"
  | "hero-slides"
  | "pages"
  | "institutions"
  | "asatidz"
  | "documents"
  | "menus"
  | "settings"
  | "simple-css"
  | "backup"
  | "users"
  | "audit";

interface SummaryStats {
  postsCount: number;
  eventsCount: number;
  schedulesCount: number;
  institutionsCount: number;
  asatidzCount: number;
  documentsCount: number;
  heroSlidesCount: number;
  unreadSecurityCount: number;
}

interface AdminDashboardShellProps {
  user: SessionUser;
  adminBasePath: string;
}

export default function AdminDashboardShell({
  user,
}: AdminDashboardShellProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loadingTab, setLoadingTab] = useState(false);

  const cacheRef = useRef<Partial<Record<string, unknown>>>({});
  const [, setRenderTick] = useState(0);

  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(
    null
  );
  const [confirmState, setConfirmState] = useState<{
    label: string;
    action: () => Promise<void>;
  } | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const notify = useCallback((msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchCached = useCallback(
    async (key: string, endpoint: string, force = false) => {
      if (!force && cacheRef.current[key] !== undefined) {
        return cacheRef.current[key];
      }
      setLoadingTab(true);
      try {
        const res = await fetch(endpoint);
        const rawText = await res.text();
        let json: { ok?: boolean; data?: unknown; error?: string } | null = null;
        try {
          json = rawText ? JSON.parse(rawText) : null;
        } catch {
          json = null;
        }

        if (!res.ok || !json || !json.ok) {
          notify(
            json?.error || `Gagal memuat data ${key} (HTTP ${res.status}).`,
            "error"
          );
          return null;
        }
        cacheRef.current[key] = json.data;
        setRenderTick((t) => t + 1);
        return json.data;
      } catch {
        notify("Koneksi ke server bermasalah.", "error");
        return null;
      } finally {
        setLoadingTab(false);
      }
    },
    [notify]
  );

  const invalidateAndReload = useCallback(
    async (key: string, endpoint: string) => {
      delete cacheRef.current[key];
      await fetchCached(key, endpoint, true);
      if (key !== "summary") {
        delete cacheRef.current.summary;
        void fetchCached("summary", "/api/admin/summary", true);
      }
    },
    [fetchCached]
  );

  useEffect(() => {
    // Selalu muat ringkasan untuk badge keamanan & metrik dashboard
    if (cacheRef.current.summary === undefined) {
      void fetchCached("summary", "/api/admin/summary");
    }

    const mapEndpoint: Partial<Record<TabKey, { key: string; url: string }>> = {
      posts: { key: "posts", url: "/api/admin/posts?pageSize=50" },
      events: { key: "events", url: "/api/admin/events" },
      schedules: { key: "schedules", url: "/api/admin/schedules" },
      galleries: { key: "galleries", url: "/api/admin/galleries" },
      "hero-slides": { key: "heroSlides", url: "/api/admin/hero-slides" },
      pages: { key: "pages", url: "/api/admin/pages" },
      institutions: { key: "institutions", url: "/api/admin/institutions" },
      asatidz: { key: "asatidz", url: "/api/admin/asatidz" },
      documents: { key: "documents", url: "/api/admin/documents" },
      menus: { key: "menus", url: "/api/admin/menus" },
      settings: { key: "settings", url: "/api/admin/settings" },
      "simple-css": { key: "settings", url: "/api/admin/settings" },
      users: { key: "users", url: "/api/admin/users" },
      audit: { key: "audit", url: "/api/admin/audit-logs" },
    };

    if (activeTab === "menus" && user.role === "super_admin") {
      void fetchCached("menus", "/api/admin/menus");
      void fetchCached("pages", "/api/admin/pages");
      void fetchCached("institutions", "/api/admin/institutions");
      return;
    }

    if (activeTab === "audit" && user.role === "super_admin") {
      void fetchCached("audit", "/api/admin/audit-logs");
      void fetchCached("security", "/api/admin/security");
      return;
    }

    const target = mapEndpoint[activeTab];
    if (target) {
      void fetchCached(target.key, target.url);
    }
  }, [activeTab, fetchCached, user.role]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const summary = cacheRef.current.summary as SummaryStats | undefined;
  const unreadSecurityCount = summary?.unreadSecurityCount ?? 0;

  const navGroups = [
    {
      heading: "Utama",
      items: [
        { key: "overview" as const, label: "Ringkasan CMS", icon: LayoutDashboard, superOnly: false, badge: 0 },
      ],
    },
    {
      heading: "Redaksi & Konten",
      items: [
        { key: "posts" as const, label: "Berita & Artikel", icon: Newspaper, superOnly: false, badge: 0 },
        { key: "events" as const, label: "Agenda Kegiatan", icon: Calendar, superOnly: false, badge: 0 },
        { key: "schedules" as const, label: "Jadwal Pengajian", icon: Clock, superOnly: false, badge: 0 },
        { key: "galleries" as const, label: "Galeri Foto", icon: ImageIcon, superOnly: false, badge: 0 },
        { key: "hero-slides" as const, label: "Hero Slider", icon: Images, superOnly: false, badge: 0 },
      ],
    },
    {
      heading: "Akademik & Halaman",
      items: [
        { key: "pages" as const, label: "Halaman Dinamis", icon: FolderOpen, superOnly: true, badge: 0 },
        { key: "institutions" as const, label: "Lembaga Pendidikan", icon: BookOpen, superOnly: true, badge: 0 },
        { key: "asatidz" as const, label: "Dewan Asatidz", icon: Users, superOnly: true, badge: 0 },
        { key: "documents" as const, label: "Dokumen PDF", icon: FileText, superOnly: true, badge: 0 },
      ],
    },
    {
      heading: "Sistem & Pengaturan",
      items: [
        { key: "menus" as const, label: "Menu Navigasi", icon: ListTree, superOnly: true, badge: 0 },
        { key: "settings" as const, label: "Identitas & Global", icon: Settings, superOnly: true, badge: 0 },
        { key: "simple-css" as const, label: "Simple CSS", icon: Code2, superOnly: true, badge: 0 },
        { key: "backup" as const, label: "Backup & Restore", icon: DatabaseBackup, superOnly: true, badge: 0 },
        { key: "users" as const, label: "Pengguna RBAC", icon: Users, superOnly: true, badge: 0 },
        { key: "audit" as const, label: "Log Audit Keamanan", icon: ShieldAlert, superOnly: true, badge: unreadSecurityCount },
      ],
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F6F8F7]">
      {/* Sidebar WordPress-Style Hijau Zamrud */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col bg-[#064E3B] text-emerald-50 transition-transform lg:sticky lg:top-0 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-emerald-800 px-5 py-4">
          <div>
            <p className="font-serif text-base font-bold text-white">
              CMS Riyadlushorfi
            </p>
            <p className="text-[11px] uppercase tracking-wider text-amber-300">
              {user.role === "super_admin" ? "Super Admin" : "Editor Redaksi"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-emerald-200 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.superOnly || user.role === "super_admin"
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.heading}>
                <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-emerald-300/75">
                  {group.heading}
                </p>
                <div className="mt-1.5 space-y-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.key);
                          setSidebarOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                          active
                            ? "bg-[#047857] text-white shadow-xs ring-1 ring-amber-400/40"
                            : "text-emerald-100/85 hover:bg-emerald-900/60 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge > 0 && (
                          <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-emerald-800 p-4">
          <div className="mb-3 text-xs">
            <p className="font-bold text-white">{user.name}</p>
            <p className="text-emerald-200/80">@{user.username}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-emerald-950/50 py-2 text-xs font-bold text-amber-300 transition hover:bg-red-900/40 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Sesi
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-[#064E3B] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-lg font-bold text-[#064E3B] sm:text-xl">
              Panel Kontrol Pondok Pesantren
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                cacheRef.current = {};
                void fetchCached("summary", "/api/admin/summary", true);
                notify("Sinkronisasi data dari database Neon dijalankan.", "success");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-[#F6F8F7]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingTab ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#064E3B]"
            >
              Lihat Website
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar Sesi"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-600 hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {toast && (
            <div
              role="status"
              className={`mb-5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-sm ${
                toast.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-[#064E3B]"
              }`}
            >
              {toast.msg}
            </div>
          )}

          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Grid 3 Kolom Statistik Lengkap */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Berita &amp; Artikel
                    </span>
                    <Newspaper className="h-5 w-5 text-[#047857]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
                    {summary?.postsCount ?? "-"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("posts")}
                    className="mt-3 text-xs font-bold text-[#047857] hover:underline"
                  >
                    Kelola Berita (Gutenberg) &rarr;
                  </button>
                </div>

                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Agenda Kegiatan
                    </span>
                    <Calendar className="h-5 w-5 text-[#B45309]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
                    {summary?.eventsCount ?? "-"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("events")}
                    className="mt-3 text-xs font-bold text-[#047857] hover:underline"
                  >
                    Kelola Agenda &rarr;
                  </button>
                </div>

                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Jadwal Pengajian Rutin
                    </span>
                    <Clock className="h-5 w-5 text-[#047857]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
                    {summary?.schedulesCount ?? "-"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("schedules")}
                    className="mt-3 text-xs font-bold text-[#047857] hover:underline"
                  >
                    Kelola Jadwal &rarr;
                  </button>
                </div>

                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Unit Pendidikan
                    </span>
                    <BookOpen className="h-5 w-5 text-[#047857]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
                    {summary?.institutionsCount ?? "-"}
                  </p>
                  {user.role === "super_admin" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("institutions")}
                      className="mt-3 text-xs font-bold text-[#047857] hover:underline"
                    >
                      Kelola Lembaga &rarr;
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Dewan Asatidz
                    </span>
                    <Users className="h-5 w-5 text-[#B45309]" />
                  </div>
                  <p className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
                    {summary?.asatidzCount ?? "-"}
                  </p>
                  {user.role === "super_admin" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("asatidz")}
                      className="mt-3 text-xs font-bold text-[#047857] hover:underline"
                    >
                      Direktori Asatidz &rarr;
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Indikator Keamanan
                    </span>
                    <ShieldCheck className="h-5 w-5 text-[#047857]" />
                  </div>
                  <p className="mt-2 font-serif text-2xl font-bold text-[#064E3B]">
                    {unreadSecurityCount > 0 ? `${unreadSecurityCount} Serangan Baru` : "Aman Terjaga"}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
                    Honeypot, IP Blocker, HTTP-Only JWT &amp; Sanitasi XSS Aktif
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-[#047857]" />
                  <h2 className="font-serif text-lg font-bold text-[#064E3B]">
                    Selamat Datang, {user.name}
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  CMS Pondok Pesantren Riyadlushorfi Wal Mantiq kini dilengkapi{" "}
                  <strong>Visual Block Editor ala Gutenberg</strong>, manajemen{" "}
                  <strong>Hero Slider</strong>, <strong>Menu 2-Panel</strong>,{" "}
                  <strong>Simple CSS</strong>, <strong>Backup JSON</strong>, serta{" "}
                  <strong>Jebakan Honeypot &amp; Pemblokiran IP</strong>. Setiap perubahan otomatis menyegarkan cache publik Vercel secara instan.
                </p>
              </div>
            </div>
          )}

          {activeTab === "posts" && (
            <PostsManager
              items={
                ((cacheRef.current.posts as { items?: never[] } | undefined)?.items ||
                  []) as never[]
              }
              onMutated={() => void invalidateAndReload("posts", "/api/admin/posts?pageSize=50")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "events" && (
            <EventsManager
              items={(cacheRef.current.events || []) as never[]}
              onMutated={() => void invalidateAndReload("events", "/api/admin/events")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "schedules" && (
            <SchedulesManager
              items={(cacheRef.current.schedules || []) as never[]}
              onMutated={() => void invalidateAndReload("schedules", "/api/admin/schedules")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "galleries" && (
            <GalleriesManager
              items={(cacheRef.current.galleries || []) as never[]}
              onMutated={() => void invalidateAndReload("galleries", "/api/admin/galleries")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "hero-slides" && (
            <HeroSlidesManager
              items={(cacheRef.current.heroSlides || []) as never[]}
              onMutated={() => void invalidateAndReload("heroSlides", "/api/admin/hero-slides")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "pages" && user.role === "super_admin" && (
            <PagesManager
              items={(cacheRef.current.pages || []) as never[]}
              onMutated={() => void invalidateAndReload("pages", "/api/admin/pages")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "institutions" && user.role === "super_admin" && (
            <InstitutionsManager
              items={(cacheRef.current.institutions || []) as never[]}
              onMutated={() =>
                void invalidateAndReload("institutions", "/api/admin/institutions")
              }
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "asatidz" && user.role === "super_admin" && (
            <AsatidzManager
              items={(cacheRef.current.asatidz || []) as never[]}
              onMutated={() => void invalidateAndReload("asatidz", "/api/admin/asatidz")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "documents" && user.role === "super_admin" && (
            <DocumentsManager
              items={(cacheRef.current.documents || []) as never[]}
              onMutated={() => void invalidateAndReload("documents", "/api/admin/documents")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "menus" && user.role === "super_admin" && (
            <MenusManager
              items={(cacheRef.current.menus || []) as NavMenuRecord[]}
              pagesList={(cacheRef.current.pages || []) as never[]}
              institutionsList={(cacheRef.current.institutions || []) as never[]}
              onMutated={() => void invalidateAndReload("menus", "/api/admin/menus")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "settings" && user.role === "super_admin" && (
            <SiteSettingsManager
              initialData={(cacheRef.current.settings as SiteSettingsRecord) || null}
              onSaved={(next) => {
                cacheRef.current.settings = next;
                setRenderTick((t) => t + 1);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "simple-css" && user.role === "super_admin" && (
            <SimpleCssManager
              initialCss={(cacheRef.current.settings as { customCss?: string } | undefined)?.customCss || ""}
              onSaved={(nextCss) => {
                const prev = (cacheRef.current.settings as Record<string, unknown>) || {};
                cacheRef.current.settings = { ...prev, customCss: nextCss };
                setRenderTick((t) => t + 1);
              }}
              onNotify={notify}
            />
          )}

          {activeTab === "backup" && user.role === "super_admin" && (
            <BackupRestoreManager
              onNotify={notify}
              onRestored={() => {
                cacheRef.current = {};
                void fetchCached("summary", "/api/admin/summary", true);
              }}
            />
          )}

          {activeTab === "users" && user.role === "super_admin" && (
            <UsersManager
              items={(cacheRef.current.users || []) as never[]}
              currentUserId={user.id}
              onMutated={() => void invalidateAndReload("users", "/api/admin/users")}
              onNotify={notify}
              onConfirmDelete={(label, action) => setConfirmState({ label, action })}
            />
          )}

          {activeTab === "audit" && user.role === "super_admin" && (
            <AuditLogsViewer
              items={(cacheRef.current.audit || []) as never[]}
              securityData={(cacheRef.current.security as never) || null}
              onSecurityMutated={() => {
                void invalidateAndReload("security", "/api/admin/security");
                void invalidateAndReload("audit", "/api/admin/audit-logs");
              }}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Custom Confirmation Modal */}
      {confirmState && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-serif text-lg font-bold text-[#064E3B]">
              Konfirmasi Penghapusan
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus <strong>{confirmState.label}</strong>? File
              terkait di penyimpanan CDN juga akan dihapus permanen.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={confirmBusy}
                onClick={() => setConfirmState(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={confirmBusy}
                onClick={async () => {
                  setConfirmBusy(true);
                  try {
                    await confirmState.action();
                  } finally {
                    setConfirmBusy(false);
                    setConfirmState(null);
                  }
                }}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {confirmBusy ? "Menghapus..." : "Ya, Hapus Permanen"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
