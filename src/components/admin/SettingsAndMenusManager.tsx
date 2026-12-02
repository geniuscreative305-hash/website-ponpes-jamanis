"use client";

import React, { useState } from "react";
import { Plus, Save, Trash2, Edit3 } from "lucide-react";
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
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: NavMenuRecord[];
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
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

  const parentMenus = items.filter((m) => !m.parentId);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Form Tambah / Edit Menu */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-5"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Item Menu" : "Tambah Item Menu Baru"}
        </h2>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600">
            Label Menu
          </label>
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Mis: Profil / Info PSB"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Tipe Tautan
            </label>
            <select
              value={urlType}
              onChange={(e) =>
                setUrlType(e.target.value === "external" ? "external" : "internal")
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="internal">Internal Slug</option>
              <option value="external">URL Eksternal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Urutan
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600">
            Slug atau URL Tujuan
          </label>
          <input
            type="text"
            required
            value={slugOrUrl}
            onChange={(e) => setSlugOrUrl(e.target.value)}
            placeholder="/profil/sejarah atau https://..."
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase text-slate-600">
            Menu Induk (Dropdown Parent)
          </label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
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
        </div>

        <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold text-slate-700">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="accent-[#047857]"
            />
            Tampilkan Menu
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={openNewTab}
              onChange={(e) => setOpenNewTab(e.target.checked)}
              className="accent-[#047857]"
            />
            Buka Tab Baru
          </label>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Menu"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
            >
              Batal
            </button>
          )}
        </div>
      </form>

      {/* Pohon Daftar Menu */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-7">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Struktur Pohon Menu Navigasi
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Menu</th>
                <th className="py-2.5 pr-3">Tujuan</th>
                <th className="py-2.5 pr-3">Urutan</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((m) => (
                <tr key={m.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-medium text-[#064E3B]">
                    {m.parentId ? (
                      <span className="ml-4 inline-flex items-center gap-1 text-slate-700">
                        <span className="text-[#B45309]">&crarr;</span> {m.label}
                      </span>
                    ) : (
                      <span className="font-bold">{m.label}</span>
                    )}
                    {!m.isVisible && (
                      <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-600">
                        Tersembunyi
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-slate-500">{m.slugOrUrl}</td>
                  <td className="py-2.5 pr-3 text-xs">{m.sortOrder}</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

