"use client";

import React, { useState } from "react";
import { upload } from "@vercel/blob/client";
import { Edit3, FileText, Loader2, Plus, Trash2, Upload } from "lucide-react";
import RichTextEditor from "./RichTextEditor";
import GutenbergBlockEditor from "./GutenbergBlockEditor";
import ImageUploadField from "./ImageUploadField";

export function PagesManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    title: string;
    slugUrl: string;
    contentHtml: string;
    heroImageUrl: string | null;
    metaTitle: string | null;
    metaDescription: string | null;
    isPublished: boolean;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slugUrl, setSlugUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setSlugUrl("");
    setHeroImageUrl("");
    setContentHtml("");
    setMetaTitle("");
    setMetaDescription("");
    setIsPublished(true);
  };

  const savePageWithStatus = async (publishState: boolean) => {
    const computedSlug =
      slugUrl.trim() ||
      title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
    if (!title.trim() || !computedSlug) {
      onNotify("Judul halaman wajib diisi.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/pages", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          slugUrl: computedSlug,
          heroImageUrl,
          contentHtml,
          metaTitle,
          metaDescription,
          isPublished: publishState,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan halaman.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Halaman dinamis berhasil disimpan!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await savePageWithStatus(isPublished);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Halaman Dinamis" : "Buat Halaman Dinamis Baru"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Judul Halaman
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Slug URL (auto-slug jika kosong, mis: profil/sejarah)
            </label>
            <input
              type="text"
              value={slugUrl}
              onChange={(e) => setSlugUrl(e.target.value)}
              placeholder="otomatis-dari-judul"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Meta Title SEO
            </label>
            <input
              type="text"
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Meta Description SEO
            </label>
            <input
              type="text"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Banner Gambar Halaman (Opsional)"
          value={heroImageUrl}
          onChange={setHeroImageUrl}
          folder="pages"
          onNotify={onNotify}
        />

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
            Konten Halaman (Visual Block Editor Gutenberg)
          </label>
          <GutenbergBlockEditor
            value={contentHtml}
            onChange={setContentHtml}
            saving={saving}
            onNotify={onNotify}
            onQuickSave={(target) => {
              const pub = target === "published";
              setIsPublished(pub);
              void savePageWithStatus(pub);
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="accent-[#047857]"
            />
            Publikasikan Halaman
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Menyimpan..." : editingId ? "Update Halaman" : "Simpan Halaman"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Halaman Dinamis
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Judul</th>
                <th className="py-2.5 pr-3">Slug URL</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((p) => (
                <tr key={p.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">{p.title}</td>
                  <td className="py-2.5 pr-3 text-xs text-slate-500">/{p.slugUrl}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        p.isPublished
                          ? "bg-emerald-50 text-[#047857]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {p.isPublished ? "Terbit" : "Draft"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setTitle(p.title);
                          setSlugUrl(p.slugUrl);
                          setHeroImageUrl(p.heroImageUrl || "");
                          setContentHtml(p.contentHtml);
                          setMetaTitle(p.metaTitle || "");
                          setMetaDescription(p.metaDescription || "");
                          setIsPublished(p.isPublished);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(`halaman "${p.title}"`, async () => {
                            const r = await fetch(`/api/admin/pages?id=${p.id}`, {
                              method: "DELETE",
                            });
                            if (r.ok) {
                              onMutated();
                              onNotify("Halaman dihapus.", "success");
                            }
                          })
                        }
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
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

export function InstitutionsManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    name: string;
    slugUrl: string;
    category: string;
    shortDesc: string;
    fullContentHtml: string;
    thumbnailUrl: string | null;
    externalPsbUrl: string | null;
    sortOrder: number;
    isActive: boolean;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [slugUrl, setSlugUrl] = useState("");
  const [category, setCategory] = useState<"formal" | "kepesantrenan">("formal");
  const [shortDesc, setShortDesc] = useState("");
  const [fullContentHtml, setFullContentHtml] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [externalPsbUrl, setExternalPsbUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setSlugUrl("");
    setCategory("formal");
    setShortDesc("");
    setFullContentHtml("");
    setThumbnailUrl("");
    setExternalPsbUrl("");
    setSortOrder(0);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/institutions", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name,
          slugUrl,
          category,
          shortDesc,
          fullContentHtml,
          thumbnailUrl,
          externalPsbUrl,
          sortOrder,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan lembaga.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Data lembaga pendidikan disimpan!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Lembaga / Program" : "Tambah Lembaga / Program Unggulan"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Lembaga / Program
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Slug URL
            </label>
            <input
              type="text"
              value={slugUrl}
              onChange={(e) => setSlugUrl(e.target.value)}
              placeholder="otomatis jika kosong"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value === "kepesantrenan" ? "kepesantrenan" : "formal"
                )
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="formal">Pendidikan Formal (RA–PT)</option>
              <option value="kepesantrenan">Kajian Kepesantrenan / Takhassus</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Deskripsi Singkat Kartu
            </label>
            <input
              type="text"
              required
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Urutan Tampil
            </label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ImageUploadField
            label="Foto / Thumbnail Lembaga"
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            folder="institutions"
            onNotify={onNotify}
          />
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Link PSB Khusus Jenjang (Opsional)
            </label>
            <input
              type="url"
              value={externalPsbUrl}
              onChange={(e) => setExternalPsbUrl(e.target.value)}
              placeholder="https://psb..."
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
            Profil Kurikulum &amp; Fasilitas Lengkap
          </label>
          <RichTextEditor value={fullContentHtml} onChange={setFullContentHtml} />
        </div>

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#047857]"
            />
            Aktif di Halaman Publik
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : editingId ? "Update Lembaga" : "Tambah Lembaga"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Jenjang &amp; Program
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Nama Lembaga</th>
                <th className="py-2.5 pr-3">Kategori</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((inst) => (
                <tr key={inst.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">
                    {inst.name}
                    <div className="text-[11px] font-normal text-slate-400">
                      /pendidikan/{inst.slugUrl}
                    </div>
                  </td>
                  <td className="py-2.5 pr-3 text-xs capitalize">{inst.category}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        inst.isActive
                          ? "bg-emerald-50 text-[#047857]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {inst.isActive ? "Aktif" : "Non-Aktif"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(inst.id);
                          setName(inst.name);
                          setSlugUrl(inst.slugUrl);
                          setCategory(
                            inst.category === "kepesantrenan" ? "kepesantrenan" : "formal"
                          );
                          setShortDesc(inst.shortDesc);
                          setFullContentHtml(inst.fullContentHtml);
                          setThumbnailUrl(inst.thumbnailUrl || "");
                          setExternalPsbUrl(inst.externalPsbUrl || "");
                          setSortOrder(inst.sortOrder);
                          setIsActive(inst.isActive);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(`lembaga "${inst.name}"`, async () => {
                            const r = await fetch(
                              `/api/admin/institutions?id=${inst.id}`,
                              { method: "DELETE" }
                            );
                            if (r.ok) {
                              onMutated();
                              onNotify("Lembaga dihapus.", "success");
                            }
                          })
                        }
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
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

export function AsatidzManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    fullName: string;
    slugUrl: string;
    roleTitle: string;
    groupType: string;
    birthPlace: string;
    birthDate: string;
    subjectsTaught: string[];
    biographyHtml: string;
    photoUrl: string | null;
    isActive: boolean;
    sortOrder: number;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [roleTitle, setRoleTitle] = useState("");
  const [groupType, setGroupType] = useState<"pengasuh" | "asatidz">("asatidz");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [subjectsText, setSubjectsText] = useState("");
  const [biographyHtml, setBiographyHtml] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setFullName("");
    setRoleTitle("");
    setGroupType("asatidz");
    setBirthPlace("");
    setBirthDate("");
    setSubjectsText("");
    setBiographyHtml("");
    setPhotoUrl("");
    setSortOrder(0);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/asatidz", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          fullName,
          roleTitle,
          groupType,
          birthPlace,
          birthDate,
          subjectsTaught: subjectsText,
          biographyHtml,
          photoUrl,
          sortOrder,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan data asatidz.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Data Dewan Pengasuh / Asatidz disimpan!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Profil Pengasuh / Asatidz" : "Tambah Pengasuh / Asatidz"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Lengkap &amp; Gelar
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Jabatan / Amanah
            </label>
            <input
              type="text"
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kelompok
            </label>
            <select
              value={groupType}
              onChange={(e) =>
                setGroupType(e.target.value === "pengasuh" ? "pengasuh" : "asatidz")
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="pengasuh">Dewan Pengasuh (Kartu Besar)</option>
              <option value="asatidz">Dewan Asatidz &amp; Ustadzah</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Tempat Lahir
            </label>
            <input
              type="text"
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Tanggal Lahir
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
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
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kitab / Mata Pelajaran Diampu (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={subjectsText}
              onChange={(e) => setSubjectsText(e.target.value)}
              placeholder="Ilmu Shorof (Kailani), Ilmu Mantiq, Fathul Qorib"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Foto Profil Resmi"
          value={photoUrl}
          onChange={setPhotoUrl}
          folder="asatidz"
          onNotify={onNotify}
        />

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
            Biografi &amp; Riwayat Keilmuan
          </label>
          <RichTextEditor value={biographyHtml} onChange={setBiographyHtml} minHeight="160px" />
        </div>

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#047857]"
            />
            Status Aktif (Tampil di Website Publik)
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : editingId ? "Update Asatidz" : "Tambah Asatidz"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Direktori Asatidz Terdaftar
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Nama &amp; Jabatan</th>
                <th className="py-2.5 pr-3">Kelompok</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((a) => (
                <tr key={a.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#064E3B]">{a.fullName}</p>
                    <p className="text-xs text-slate-500">{a.roleTitle}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-xs capitalize">{a.groupType}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        a.isActive
                          ? "bg-emerald-50 text-[#047857]"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {a.isActive ? "Aktif" : "Non-Aktif"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(a.id);
                          setFullName(a.fullName);
                          setRoleTitle(a.roleTitle);
                          setGroupType(
                            a.groupType === "pengasuh" ? "pengasuh" : "asatidz"
                          );
                          setBirthPlace(a.birthPlace);
                          setBirthDate(a.birthDate);
                          setSubjectsText((a.subjectsTaught || []).join(", "));
                          setBiographyHtml(a.biographyHtml);
                          setPhotoUrl(a.photoUrl || "");
                          setSortOrder(a.sortOrder);
                          setIsActive(a.isActive);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(`data "${a.fullName}"`, async () => {
                            const r = await fetch(`/api/admin/asatidz?id=${a.id}`, {
                              method: "DELETE",
                            });
                            if (r.ok) {
                              onMutated();
                              onNotify("Data asatidz dihapus.", "success");
                            }
                          })
                        }
                        className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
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

export function DocumentsManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    title: string;
    category: string;
    description: string;
    fileUrl: string;
    fileSizeKb: number;
    isPublished: boolean;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"PSB" | "Akademik" | "Umum">("PSB");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [fileSizeKb, setFileSizeKb] = useState(0);
  const [isPublished, setIsPublished] = useState(true);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      onNotify("Ukuran file PDF maksimal 10 MB.", "error");
      e.target.value = "";
      return;
    }

    setUploadingPdf(true);
    try {
      const blob = await upload(`documents/${Date.now()}-${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload/pdf-token",
      });

      // Verifikasi magic bytes %PDF- di sisi server
      const verifyRes = await fetch("/api/upload/pdf-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: blob.url }),
      });
      const verifyJson = await verifyRes.json();
      if (!verifyRes.ok || !verifyJson.ok) {
        onNotify(verifyJson.error || "File ditolak oleh verifikasi PDF.", "error");
        return;
      }

      setFileUrl(verifyJson.data.url);
      setFileSizeKb(verifyJson.data.sizeKb);
      onNotify("Dokumen PDF berhasil diunggah & diverifikasi!", "success");
    } catch (err) {
      onNotify(
        `Upload PDF gagal: ${(err as Error).message || "Pastikan BLOB_READ_WRITE_TOKEN aktif."}`,
        "error"
      );
    } finally {
      setUploadingPdf(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      onNotify("Unggah file PDF atau isi URL dokumen terlebih dahulu.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          fileUrl,
          fileSizeKb: fileSizeKb || 100,
          isPublished,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan dokumen.", "error");
        return;
      }
      setTitle("");
      setDescription("");
      setFileUrl("");
      setFileSizeKb(0);
      onMutated();
      onNotify("Dokumen PDF berhasil diterbitkan!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Unggah Dokumen Unduhan PDF (Maks 10 MB)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Judul Dokumen
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Mis: Brosur PSB Gelombang I 2026"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value === "PSB" || e.target.value === "Akademik"
                    ? e.target.value
                    : "Umum"
                )
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="PSB">PSB (Pendaftaran)</option>
              <option value="Akademik">Akademik &amp; Kalender</option>
              <option value="Umum">Umum</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Keterangan Singkat
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-emerald-900/20 bg-[#F6F8F7] p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#047857] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#064E3B]">
              {uploadingPdf ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mengunggah &amp; Verifikasi PDF...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Pilih &amp; Upload PDF (Maks 10 MB)
                </>
              )}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handlePdfUpload}
                disabled={uploadingPdf}
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={fileUrl}
              onChange={(e) => setFileUrl(e.target.value)}
              placeholder="URL PDF otomatis terisi setelah upload..."
              className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="accent-[#047857]"
            />
            Publikasikan Dokumen
          </label>
          <button
            type="submit"
            disabled={saving || uploadingPdf}
            className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan Dokumen"}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Dokumen Resmi
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Dokumen</th>
                <th className="py-2.5 pr-3">Kategori</th>
                <th className="py-2.5 pr-3">Ukuran</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((d) => (
                <tr key={d.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3">
                    <a
                      href={d.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-[#064E3B] hover:underline"
                    >
                      <FileText className="h-4 w-4 text-[#B45309]" />
                      {d.title}
                    </a>
                  </td>
                  <td className="py-2.5 pr-3 text-xs">{d.category}</td>
                  <td className="py-2.5 pr-3 text-xs">{d.fileSizeKb} KB</td>
                  <td className="py-2.5 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmDelete(`dokumen "${d.title}"`, async () => {
                          const r = await fetch(`/api/admin/documents?id=${d.id}`, {
                            method: "DELETE",
                          });
                          if (r.ok) {
                            onMutated();
                            onNotify("Dokumen dihapus.", "success");
                          }
                        })
                      }
                      className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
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

