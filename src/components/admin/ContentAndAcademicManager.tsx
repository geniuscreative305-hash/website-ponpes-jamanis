"use client";

import React, { useMemo, useState } from "react";
import { upload } from "@vercel/blob/client";
import {
  ArrowLeft,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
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
  const [viewMode, setViewMode] = useState<"list" | "editor">("list");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<"" | "publish" | "draft" | "delete">("");
  const [bulkBusy, setBulkBusy] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slugUrl, setSlugUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    items.forEach((p) => {
      if (p.isPublished) published += 1;
      else draft += 1;
    });
    return { all: items.length, published, draft };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((p) => {
      if (statusFilter === "published" && !p.isPublished) return false;
      if (statusFilter === "draft" && p.isPublished) return false;
      if (q) {
        const hay = `${p.title} ${p.slugUrl} ${p.metaDescription || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, searchQuery]);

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

  const openCreate = () => {
    reset();
    setViewMode("editor");
  };

  const openEdit = (p: (typeof items)[number]) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlugUrl(p.slugUrl);
    setHeroImageUrl(p.heroImageUrl || "");
    setContentHtml(p.contentHtml);
    setMetaTitle(p.metaTitle || "");
    setMetaDescription(p.metaDescription || "");
    setIsPublished(p.isPublished);
    setViewMode("editor");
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
      setViewMode("list");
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

  const toggleSelectAll = () => {
    if (
      filteredItems.length > 0 &&
      filteredItems.every((p) => selectedIds.includes(p.id))
    ) {
      setSelectedIds((prev) =>
        prev.filter((id) => !filteredItems.some((p) => p.id === id))
      );
    } else {
      setSelectedIds(Array.from(new Set([...selectedIds, ...filteredItems.map((p) => p.id)])));
    }
  };

  const toggleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const executeBulkAction = async (
    ids: number[],
    action: "publish" | "draft" | "delete"
  ) => {
    setBulkBusy(true);
    try {
      const res = await fetch("/api/admin/pages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, action }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menjalankan aksi.", "error");
        return;
      }
      setSelectedIds([]);
      setBulkAction("");
      onMutated();
      onNotify(
        action === "delete"
          ? "Halaman terpilih berhasil dihapus."
          : action === "publish"
          ? "Halaman terpilih berhasil diterbitkan."
          : "Halaman terpilih dipindahkan ke Draft.",
        "success"
      );
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkApply = () => {
    if (!bulkAction || selectedIds.length === 0) return;
    if (bulkAction === "delete") {
      onConfirmDelete(`${selectedIds.length} halaman terpilih`, async () => {
        await executeBulkAction(selectedIds, "delete");
      });
      return;
    }
    void executeBulkAction(selectedIds, bulkAction);
  };

  if (viewMode === "editor") {
    return (
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                reset();
                setViewMode("list");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#064E3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar
            </button>
            <h2 className="font-serif text-lg font-bold text-[#064E3B]">
              {editingId ? "Edit Halaman Dinamis" : "Buat Halaman Dinamis Baru"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setIsPublished(false);
                void savePageWithStatus(false);
              }}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Simpan Draft
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#064E3B] disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? "Menyimpan..." : editingId ? "Update Halaman" : "Simpan Halaman"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-8">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Judul Halaman
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul halaman..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base font-semibold text-[#064E3B] focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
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
          </div>

          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="border-b border-slate-100 pb-2.5 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Publikasi &amp; Slug URL
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-[#047857]"
                />
                Publikasikan Halaman (Terbit)
              </label>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Slug URL (mis: profil/sejarah)
                </label>
                <input
                  type="text"
                  value={slugUrl}
                  onChange={(e) => setSlugUrl(e.target.value)}
                  placeholder="otomatis-dari-judul"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <ImageUploadField
                label="Banner Gambar Halaman (Opsional)"
                value={heroImageUrl}
                onChange={setHeroImageUrl}
                folder="pages"
                onNotify={onNotify}
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="border-b border-slate-100 pb-2.5 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Pengaturan SEO
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Meta Title SEO
                </label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Meta Description SEO
                </label>
                <textarea
                  rows={2}
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    );
  }

  const allVisibleSelected =
    filteredItems.length > 0 &&
    filteredItems.every((p) => selectedIds.includes(p.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-bold text-[#064E3B]">
            Pages (Halaman Dinamis)
          </h2>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D97706] bg-white px-3.5 py-1.5 text-xs font-bold text-[#B45309] shadow-2xs transition hover:border-[#047857] hover:bg-[#047857] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Halaman
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`transition ${
                statusFilter === "all"
                  ? "font-bold text-[#B45309] underline decoration-2 underline-offset-4"
                  : "font-medium text-slate-500 hover:text-[#064E3B]"
              }`}
            >
              Semua ({counts.all})
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setStatusFilter("published")}
              className={`transition ${
                statusFilter === "published"
                  ? "font-bold text-[#047857] underline decoration-2 underline-offset-4"
                  : "font-medium text-slate-500 hover:text-[#064E3B]"
              }`}
            >
              Terbit ({counts.published})
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setStatusFilter("draft")}
              className={`transition ${
                statusFilter === "draft"
                  ? "font-bold text-amber-600 underline decoration-2 underline-offset-4"
                  : "font-medium text-slate-500 hover:text-[#064E3B]"
              }`}
            >
              Draft ({counts.draft})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul atau slug halaman..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-700 focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F9FBFA] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bulkAction}
              onChange={(e) =>
                setBulkAction(e.target.value as "" | "publish" | "draft" | "delete")
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#047857] focus:outline-none"
            >
              <option value="">Bulk actions</option>
              <option value="publish">Terbitkan</option>
              <option value="draft">Jadikan Draft</option>
              <option value="delete">Hapus Permanen</option>
            </select>
            <button
              type="button"
              disabled={!bulkAction || selectedIds.length === 0 || bulkBusy}
              onClick={handleBulkApply}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#047857] hover:text-[#047857] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {bulkBusy ? "Memproses..." : "Apply"}
            </button>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {filteredItems.length} item
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-10 py-3 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Pilih semua halaman"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#047857]"
                  />
                </th>
                <th className="py-3 pr-4">Judul</th>
                <th className="py-3 pr-4">Slug URL</th>
                <th className="py-3 pr-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-xs text-slate-500">
                    Tidak ada halaman yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((p) => (
                  <tr key={p.id} className="group transition hover:bg-[#F6F8F7]/80">
                    <td className="py-3.5 pl-5 pr-2 align-top">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(p.id)}
                        onChange={() => toggleSelectOne(p.id)}
                        aria-label={`Pilih ${p.title}`}
                        className="mt-1 h-3.5 w-3.5 rounded border-slate-300 accent-[#047857]"
                      />
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-start gap-3">
                        {p.heroImageUrl ? (
                          <img
                            src={p.heroImageUrl}
                            alt={p.title}
                            loading="lazy"
                            decoding="async"
                            className="h-11 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                            <FileText className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="text-left font-bold text-[#064E3B] transition hover:text-[#047857]"
                          >
                            {p.title}
                          </button>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="inline-flex items-center gap-1 text-[#047857] hover:underline"
                            >
                              <Edit3 className="h-3 w-3" />
                              Edit
                            </button>
                            <span className="text-slate-300">|</span>
                            <button
                              type="button"
                              onClick={() =>
                                void executeBulkAction(
                                  [p.id],
                                  p.isPublished ? "draft" : "publish"
                                )
                              }
                              className="text-slate-600 hover:text-[#064E3B] hover:underline"
                            >
                              {p.isPublished ? "Jadikan Draft" : "Terbitkan"}
                            </button>
                            <span className="text-slate-300">|</span>
                            <a
                              href={`/${p.slugUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-0.5 text-slate-600 hover:text-[#047857] hover:underline"
                            >
                              Lihat
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                            <span className="text-slate-300">|</span>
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
                              className="inline-flex items-center gap-1 text-red-600 hover:underline"
                            >
                              <Trash2 className="h-3 w-3" />
                              Trash
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 align-top text-xs font-mono text-slate-500">
                      /{p.slugUrl}
                    </td>
                    <td className="py-3.5 pr-5 align-top">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          p.isPublished
                            ? "bg-emerald-50 text-[#047857]"
                            : "bg-amber-50 text-[#B45309]"
                        }`}
                      >
                        {p.isPublished ? "Terbit" : "Draft"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-10 py-2.5 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Pilih semua halaman bawah"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#047857]"
                  />
                </th>
                <th className="py-2.5 pr-4">Judul</th>
                <th className="py-2.5 pr-4">Slug URL</th>
                <th className="py-2.5 pr-5">Status</th>
              </tr>
            </tfoot>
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

