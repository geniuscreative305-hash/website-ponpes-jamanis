"use client";

import React, { useEffect, useState } from "react";
import { Plus, Save, Trash2, Edit3, ChevronDown, ArrowUp, ArrowDown, Globe } from "lucide-react";
import ImageUploadField from "./ImageUploadField";

interface StatItem {
  value: string;
  label: string;
}

interface HeroSlideItem {
  imageUrl: string;
  title?: string;
  subtitle?: string;
}

const DEFAULT_SLIDES: HeroSlideItem[] = [
  {
    imageUrl: "/images/seed/hero-ponpes.svg",
    title: "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak",
    subtitle:
      "Portal Resmi Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi.",
  },
  {
    imageUrl: "/images/seed/hero-ponpes-2.svg",
    title: "Sinergi Kurikulum Madrasah Formal & Pengajian Kitab Kuning",
    subtitle:
      "Membina santri unggul dalam ilmu alat Shorof dan Mantiq serta berprestasi di jenjang RA hingga Perguruan Tinggi.",
  },
  {
    imageUrl: "/images/seed/hero-ponpes-3.svg",
    title: "Penerimaan Santri Baru (PSB) Tahun Ajaran 2026/2027",
    subtitle:
      "Mari bergabung bersama keluarga besar Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi.",
  },
];

export interface SiteSettingsRecord {
  siteName: string;
  tagline: string;
  tabTitle: string;
  metaDescription: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  footerLogoUrl: string | null;
  address: string;
  whatsappNumber: string;
  email: string;
  socialLinksJson: Record<string, string>;
  psbExternalUrl: string;
  announcementActive: boolean;
  announcementText: string;
  announcementLink: string;
  sambutanTitle: string;
  sambutanQuote: string;
  sambutanName: string;
  sambutanRole: string;
  sambutanPhotoUrl: string | null;
  videoProfilUrl: string | null;
  statsJson: StatItem[];
  heroSlidesJson?: HeroSlideItem[];
}

export interface NavMenuRecord {
  id: number;
  label: string;
  urlType: string;
  slugOrUrl: string;
  parentId: number | null;
  sortOrder: number;
  openNewTab: boolean;
  isVisible: boolean;
}

export function SiteSettingsManager({
  initialData,
  onSaved,
  onNotify,
}: {
  initialData: SiteSettingsRecord | null;
  onSaved: (next: SiteSettingsRecord) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}) {
  const [form, setForm] = useState<SiteSettingsRecord>(
    initialData || {
      siteName: "Pondok Pesantren Riyadlushorfi Wal Mantiq",
      tagline: "Babakan Jamanis Parigi",
      tabTitle: "Pondok Pesantren Riyadlushorfi Wal Mantiq | Babakan Jamanis Parigi",
      metaDescription: "",
      logoUrl: "",
      faviconUrl: "",
      footerLogoUrl: "",
      address: "",
      whatsappNumber: "",
      email: "",
      socialLinksJson: { instagram: "", youtube: "", facebook: "", tiktok: "" },
      psbExternalUrl: "",
      announcementActive: true,
      announcementText: "",
      announcementLink: "/info-psb",
      sambutanTitle: "Sambutan Dewan Pengasuh",
      sambutanQuote: "",
      sambutanName: "",
      sambutanRole: "",
      sambutanPhotoUrl: "",
      videoProfilUrl: "",
      statsJson: [
        { value: "1.250+", label: "Santri Aktif" },
        { value: "48+", label: "Dewan Asatidz" },
        { value: "7", label: "Lembaga & Takhassus" },
        { value: "35+", label: "Tahun Pengabdian" },
      ],
      heroSlidesJson: DEFAULT_SLIDES,
    }
  );
  const slidesList =
    form.heroSlidesJson && form.heroSlidesJson.length > 0
      ? form.heroSlidesJson
      : DEFAULT_SLIDES;
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm(initialData);
    }
  }, [initialData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan pengaturan.", "error");
        return;
      }
      onSaved(json.data);
      onNotify("Pengaturan situs & halaman publik berhasil diperbarui!", "success");
    } catch {
      onNotify("Koneksi gagal saat menyimpan pengaturan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Identitas & SEO Global */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Identitas Situs, Logo &amp; SEO Global
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Pesantren (Header &amp; Footer)
            </label>
            <input
              type="text"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Sub-Judul Identitas (Tagline)
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Judul Tab Browser (&lt;title&gt;)
            </label>
            <input
              type="text"
              value={form.tabTitle}
              onChange={(e) => setForm({ ...form, tabTitle: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Link Portal Eksternal PSB
            </label>
            <input
              type="url"
              value={form.psbExternalUrl}
              onChange={(e) => setForm({ ...form, psbExternalUrl: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Meta Deskripsi SEO Global
            </label>
            <textarea
              rows={2}
              value={form.metaDescription}
              onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <ImageUploadField
            label="Logo Utama Header"
            value={form.logoUrl || ""}
            onChange={(url) => setForm({ ...form, logoUrl: url })}
            folder="brand"
            onNotify={onNotify}
          />
          <ImageUploadField
            label="Logo Footer"
            value={form.footerLogoUrl || ""}
            onChange={(url) => setForm({ ...form, footerLogoUrl: url })}
            folder="brand"
            onNotify={onNotify}
          />
          <ImageUploadField
            label="Favicon (Tab Browser)"
            value={form.faviconUrl || ""}
            onChange={(url) => setForm({ ...form, faviconUrl: url })}
            folder="brand"
            isFavicon
            onNotify={onNotify}
          />
        </div>

        {/* Live Preview Logo & Favicon Tab Browser */}
        <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl border border-emerald-900/10 bg-[#F6F8F7] p-4 md:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Live Preview Header Pondok
            </p>
            <div className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#064E3B] p-1">
                <img
                  src={form.logoUrl || "/images/seed/logo-ponpes.svg"}
                  alt="Preview Logo"
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate font-serif text-xs font-bold text-[#064E3B]">
                  {form.siteName.toUpperCase()}
                </p>
                <p className="truncate text-[10px] font-semibold uppercase tracking-widest text-[#B45309]">
                  {form.tagline}
                </p>
              </div>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Live Preview Tab Browser &amp; Favicon
            </p>
            <div className="mt-2 rounded-xl border border-slate-200 bg-slate-100 p-2">
              <div className="inline-flex max-w-full items-center gap-2 rounded-t-lg border border-b-0 border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
                <img
                  src={form.faviconUrl || "/images/seed/favicon.svg"}
                  alt="Preview Favicon"
                  className="h-4 w-4 shrink-0 object-contain"
                />
                <span className="truncate text-xs font-medium text-slate-700">
                  {form.tabTitle || form.siteName}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Announcement Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-[#064E3B]">
            Top Announcement Bar (Pengumuman Atas)
          </h2>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={form.announcementActive}
              onChange={(e) =>
                setForm({ ...form, announcementActive: e.target.checked })
              }
              className="h-4 w-4 accent-[#047857]"
            />
            Tampilkan di Website
          </label>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Teks Pengumuman
            </label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) =>
                setForm({ ...form, announcementText: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Tautan Klik Cepat
            </label>
            <input
              type="text"
              value={form.announcementLink}
              onChange={(e) =>
                setForm({ ...form, announcementLink: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Slide Hero Banner (3 Gambar) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Slider Gambar Hero Beranda (3 Slide)
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Gambar hero akan bergeser otomatis saat tidak di-hover dan dapat digeser manual oleh pengunjung.
        </p>
        <div className="mt-4 space-y-4">
          {slidesList.slice(0, 3).map((slide, idx) => (
            <div
              key={idx}
              className="space-y-3 rounded-xl border border-slate-200 bg-[#F6F8F7] p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Slide Hero #{idx + 1}
              </p>
              <ImageUploadField
                label={`Gambar Slide #${idx + 1}`}
                value={slide.imageUrl || ""}
                onChange={(url) => {
                  const next = [...slidesList];
                  next[idx] = { ...next[idx], imageUrl: url };
                  setForm({ ...form, heroSlidesJson: next });
                }}
                folder="hero"
                onNotify={onNotify}
              />
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600">
                    Judul Slide #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={slide.title || ""}
                    onChange={(e) => {
                      const next = [...slidesList];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setForm({ ...form, heroSlidesJson: next });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-600">
                    Subjudul Slide #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={slide.subtitle || ""}
                    onChange={(e) => {
                      const next = [...slidesList];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setForm({ ...form, heroSlidesJson: next });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Sambutan Pengasuh & Video Profil */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Sambutan Pengasuh &amp; Video Profil
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Pengasuh &amp; Gelar
            </label>
            <input
              type="text"
              value={form.sambutanName}
              onChange={(e) => setForm({ ...form, sambutanName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Jabatan Pengasuh
            </label>
            <input
              type="text"
              value={form.sambutanRole}
              onChange={(e) => setForm({ ...form, sambutanRole: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kutipan Sambutan
            </label>
            <textarea
              rows={3}
              value={form.sambutanQuote}
              onChange={(e) => setForm({ ...form, sambutanQuote: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <ImageUploadField
            label="Foto Dewan Pengasuh"
            value={form.sambutanPhotoUrl || ""}
            onChange={(url) => setForm({ ...form, sambutanPhotoUrl: url })}
            folder="brand"
            onNotify={onNotify}
          />
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              URL Video Profil YouTube
            </label>
            <input
              type="text"
              value={form.videoProfilUrl || ""}
              onChange={(e) => setForm({ ...form, videoProfilUrl: e.target.value })}
              placeholder="https://www.youtube.com/watch?v=..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Statistik & Kontak */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Pita Statistik &amp; Kontak Resmi
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(form.statsJson || []).map((st, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-[#F6F8F7] p-3">
              <input
                type="text"
                value={st.value}
                onChange={(e) => {
                  const next = [...form.statsJson];
                  next[idx] = { ...next[idx], value: e.target.value };
                  setForm({ ...form, statsJson: next });
                }}
                placeholder="Angka (mis: 1.250+)"
                className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-bold text-[#064E3B]"
              />
              <input
                type="text"
                value={st.label}
                onChange={(e) => {
                  const next = [...form.statsJson];
                  next[idx] = { ...next[idx], label: e.target.value };
                  setForm({ ...form, statsJson: next });
                }}
                placeholder="Keterangan"
                className="mt-2 w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nomor WhatsApp (628xxx)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Email Resmi
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Alamat Pesantren
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#047857] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#064E3B] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan Pengaturan..." : "Simpan Seluruh Pengaturan"}
        </button>
      </div>
    </form>
  );
}

export function MenusManager({
  items,
  pagesList = [],
  institutionsList = [],
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: NavMenuRecord[];
  pagesList?: Array<{ id: number; title: string; slugUrl: string }>;
  institutionsList?: Array<{ id: number; name: string; slugUrl: string }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [openAccordion, setOpenAccordion] = useState<
    "pages" | "institutions" | "categories" | "custom"
  >("pages");
  const [selectedSources, setSelectedSources] = useState<Record<string, boolean>>({});
  const [targetParentId, setTargetParentId] = useState<string>("");

  // Custom Link / Edit Form state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [label, setLabel] = useState("");
  const [urlType, setUrlType] = useState<"internal" | "external">("internal");
  const [slugOrUrl, setSlugOrUrl] = useState("");
  const [parentId, setParentId] = useState<string>("");
  const [sortOrder, setSortOrder] = useState(0);
  const [openNewTab, setOpenNewTab] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setLabel("");
    setUrlType("internal");
    setSlugOrUrl("");
    setParentId("");
    setSortOrder(0);
    setOpenNewTab(false);
    setIsVisible(true);
  };

  const startEdit = (m: NavMenuRecord) => {
    setEditingId(m.id);
    setLabel(m.label);
    setUrlType(m.urlType === "external" ? "external" : "internal");
    setSlugOrUrl(m.slugOrUrl);
    setParentId(m.parentId ? String(m.parentId) : "");
    setSortOrder(m.sortOrder);
    setOpenNewTab(m.openNewTab);
    setIsVisible(m.isVisible);
  };

  const addSelectedItemsToMenu = async (
    entries: Array<{ key: string; label: string; slugOrUrl: string }>
  ) => {
    const picked = entries.filter((e) => selectedSources[e.key]);
    if (picked.length === 0) {
      onNotify("Centang minimal 1 item untuk ditambahkan ke menu.", "error");
      return;
    }
    setSaving(true);
    try {
      let baseOrder = items.length + 1;
      for (const entry of picked) {
        await fetch("/api/admin/menus", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            label: entry.label,
            urlType: "internal",
            slugOrUrl: entry.slugOrUrl,
            parentId: targetParentId ? Number(targetParentId) : null,
            sortOrder: baseOrder++,
            openNewTab: false,
            isVisible: true,
          }),
        });
      }
      setSelectedSources({});
      onMutated();
      onNotify(`${picked.length} item berhasil ditambahkan ke struktur menu!`, "success");
    } catch {
      onNotify("Gagal menambahkan item menu.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const res = await fetch("/api/admin/menus", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          label,
          urlType,
          slugOrUrl,
          parentId: parentId ? Number(parentId) : null,
          sortOrder: Number(sortOrder),
          openNewTab,
          isVisible,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan menu.", "error");
        return;
      }
      resetForm();
      onMutated();
      onNotify("Struktur menu navigasi diperbarui!", "success");
    } catch {
      onNotify("Terjadi kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const quickAdjustOrder = async (m: NavMenuRecord, delta: number) => {
    await fetch("/api/admin/menus", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...m,
        sortOrder: Math.max(0, m.sortOrder + delta),
      }),
    });
    onMutated();
  };

  const parentMenus = items.filter((m) => !m.parentId);
  const categoryItems = [
    { key: "cat_home", label: "Beranda", slugOrUrl: "/" },
    { key: "cat_berita", label: "Berita & Artikel", slugOrUrl: "/berita" },
    { key: "cat_berita_pengumuman", label: "Kategori: Pengumuman", slugOrUrl: "/berita?kategori=Pengumuman" },
    { key: "cat_berita_prestasi", label: "Kategori: Prestasi", slugOrUrl: "/berita?kategori=Prestasi" },
    { key: "cat_berita_kajian", label: "Kategori: Kajian", slugOrUrl: "/berita?kategori=Kajian" },
    { key: "cat_agenda", label: "Agenda & Pengajian", slugOrUrl: "/agenda" },
    { key: "cat_asatidz", label: "Dewan Pengasuh & Asatidz", slugOrUrl: "/asatidz" },
    { key: "cat_psb", label: "Info PSB", slugOrUrl: "/info-psb" },
    { key: "cat_unduhan", label: "Pusat Unduhan PDF", slugOrUrl: "/unduhan" },
  ];

  const pageEntries = pagesList.map((p) => ({
    key: `page_${p.id}`,
    label: p.title,
    slugOrUrl: p.slugUrl.startsWith("/") ? p.slugUrl : `/${p.slugUrl}`,
  }));

  const instEntries = institutionsList.map((i) => ({
    key: `inst_${i.id}`,
    label: i.name,
    slugOrUrl: `/pendidikan/${i.slugUrl}`,
  }));

  // Susun hierarki induk -> anak agar rapi di panel kanan
  const orderedTree: Array<NavMenuRecord & { isChild: boolean }> = [];
  for (const root of parentMenus) {
    orderedTree.push({ ...root, isChild: false });
    const kids = items.filter((c) => c.parentId === root.id);
    for (const k of kids) {
      orderedTree.push({ ...k, isChild: true });
    }
  }
  const orphans = items.filter(
    (m) => m.parentId && !parentMenus.some((p) => p.id === m.parentId)
  );
  for (const o of orphans) orderedTree.push({ ...o, isChild: true });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* PANEL KIRI: Sumber Item Menu (Ala Appearance > Menus WordPress) */}
      <div className="space-y-3 lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
          <h2 className="font-serif text-base font-bold text-[#064E3B]">
            Tambah Item Menu
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Pilih sumber halaman/kategori atau masukkan tautan kustom.
          </p>

          <div className="mt-3">
            <label className="block text-[11px] font-bold uppercase text-slate-600">
              Masukkan Sebagai:
            </label>
            <select
              value={targetParentId}
              onChange={(e) => setTargetParentId(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs"
            >
              <option value="">-- Menu Utama (Top Level) --</option>
              {parentMenus.map((p) => (
                <option key={p.id} value={p.id}>
                  Sub-menu di bawah: {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Accordion 1: Halaman Dinamis */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <button
            type="button"
            onClick={() => setOpenAccordion(openAccordion === "pages" ? "custom" : "pages")}
            className="flex w-full items-center justify-between bg-[#F6F8F7] px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#064E3B]"
          >
            <span>Halaman Dinamis ({pageEntries.length})</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          {openAccordion === "pages" && (
            <div className="space-y-2 p-4">
              {pageEntries.length === 0 ? (
                <p className="text-xs text-slate-400">Belum ada halaman dinamis.</p>
              ) : (
                <div className="max-h-48 space-y-1.5 overflow-y-auto">
                  {pageEntries.map((entry) => (
                    <label
                      key={entry.key}
                      className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs hover:bg-[#F6F8F7]"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(selectedSources[entry.key])}
                        onChange={(e) =>
                          setSelectedSources({
                            ...selectedSources,
                            [entry.key]: e.target.checked,
                          })
                        }
                        className="accent-[#047857]"
                      />
                      <span className="truncate font-medium text-slate-700">{entry.label}</span>
                    </label>
                  ))}
                </div>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => void addSelectedItemsToMenu(pageEntries)}
                className="w-full rounded-xl bg-[#047857] py-2 text-xs font-bold text-white hover:bg-[#064E3B] disabled:opacity-50"
              >
                Tambahkan ke Menu
              </button>
            </div>
          )}
        </div>

        {/* Accordion 2: Lembaga Pendidikan */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <button
            type="button"
            onClick={() =>
              setOpenAccordion(openAccordion === "institutions" ? "custom" : "institutions")
            }
            className="flex w-full items-center justify-between bg-[#F6F8F7] px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#064E3B]"
          >
            <span>Lembaga Pendidikan ({instEntries.length})</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          {openAccordion === "institutions" && (
            <div className="space-y-2 p-4">
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {instEntries.map((entry) => (
                  <label
                    key={entry.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs hover:bg-[#F6F8F7]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(selectedSources[entry.key])}
                      onChange={(e) =>
                        setSelectedSources({
                          ...selectedSources,
                          [entry.key]: e.target.checked,
                        })
                      }
                      className="accent-[#047857]"
                    />
                    <span className="truncate font-medium text-slate-700">{entry.label}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void addSelectedItemsToMenu(instEntries)}
                className="w-full rounded-xl bg-[#047857] py-2 text-xs font-bold text-white hover:bg-[#064E3B] disabled:opacity-50"
              >
                Tambahkan ke Menu
              </button>
            </div>
          )}
        </div>

        {/* Accordion 3: Kategori Berita & Modul Bawaan */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <button
            type="button"
            onClick={() =>
              setOpenAccordion(openAccordion === "categories" ? "custom" : "categories")
            }
            className="flex w-full items-center justify-between bg-[#F6F8F7] px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-[#064E3B]"
          >
            <span>Kategori Berita &amp; Rute Portal</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          {openAccordion === "categories" && (
            <div className="space-y-2 p-4">
              <div className="max-h-48 space-y-1.5 overflow-y-auto">
                {categoryItems.map((entry) => (
                  <label
                    key={entry.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg p-1.5 text-xs hover:bg-[#F6F8F7]"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(selectedSources[entry.key])}
                      onChange={(e) =>
                        setSelectedSources({
                          ...selectedSources,
                          [entry.key]: e.target.checked,
                        })
                      }
                      className="accent-[#047857]"
                    />
                    <span className="truncate font-medium text-slate-700">{entry.label}</span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void addSelectedItemsToMenu(categoryItems)}
                className="w-full rounded-xl bg-[#047857] py-2 text-xs font-bold text-white hover:bg-[#064E3B] disabled:opacity-50"
              >
                Tambahkan ke Menu
              </button>
            </div>
          )}
        </div>

        {/* Accordion 4: Custom Link & Editor Item */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
        >
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#047857]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
              {editingId ? "Edit Item Menu Terpilih" : "Custom Link / Tautan Kustom"}
            </h3>
          </div>

          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label Menu (mis: Portal PSB)"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />

          <div className="grid grid-cols-2 gap-2">
            <select
              value={urlType}
              onChange={(e) =>
                setUrlType(e.target.value === "external" ? "external" : "internal")
              }
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="internal">Internal Slug</option>
              <option value="external">URL Eksternal</option>
            </select>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              placeholder="Urutan"
              className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
            />
          </div>

          <input
            type="text"
            required
            value={slugOrUrl}
            onChange={(e) => setSlugOrUrl(e.target.value)}
            placeholder="/halaman atau https://..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
          />

          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
          >
            <option value="">-- Menu Utama (Top Level) --</option>
            {parentMenus
              .filter((p) => p.id !== editingId)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  Sub-menu dari: {p.label}
                </option>
              ))}
          </select>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-700">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isVisible}
                onChange={(e) => setIsVisible(e.target.checked)}
                className="accent-[#047857]"
              />
              Tampilkan
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={openNewTab}
                onChange={(e) => setOpenNewTab(e.target.checked)}
                className="accent-[#047857]"
              />
              Buka Tab Baru
            </label>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-3 py-2 text-xs font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambahkan ke Menu"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </div>

      {/* PANEL KANAN: Struktur Hierarki Menu Utama & Sub-menu Dropdown */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#064E3B]">
              Struktur Menu Navigasi (Navbar Publik)
            </h2>
            <p className="text-xs text-slate-500">
              Setiap perubahan otomatis disinkronkan ke header website publik.
            </p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#047857]">
            {items.length} Item
          </span>
        </div>

        <div className="mt-4 space-y-2">
          {orderedTree.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Belum ada item menu navigasi. Tambahkan melalui panel di sebelah kiri.
            </p>
          ) : (
            orderedTree.map((m) => (
              <div
                key={m.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 transition hover:border-[#047857]/40 ${
                  m.isChild
                    ? "ml-6 border-emerald-900/10 bg-[#F6F8F7]"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {m.isChild && <span className="text-xs font-bold text-[#B45309]">&crarr;</span>}
                    <span className="font-semibold text-[#064E3B]">{m.label}</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                      Urutan: {m.sortOrder}
                    </span>
                    {m.openNewTab && (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                        Tab Baru
                      </span>
                    )}
                    {!m.isVisible && (
                      <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600">
                        Tersembunyi
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-slate-500">{m.slugOrUrl}</p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void quickAdjustOrder(m, -1)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-[#047857]"
                    title="Naikkan urutan"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void quickAdjustOrder(m, 1)}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-[#047857]"
                    title="Turunkan urutan"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(m)}
                    className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                    title="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onConfirmDelete(`menu "${m.label}"`, async () => {
                        const r = await fetch(`/api/admin/menus?id=${m.id}`, {
                          method: "DELETE",
                        });
                        if (r.ok) {
                          onMutated();
                          onNotify("Menu dihapus.", "success");
                        }
                      })
                    }
                    className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    title="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

