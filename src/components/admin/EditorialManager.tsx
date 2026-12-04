"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import GutenbergBlockEditor from "./GutenbergBlockEditor";
import ImageUploadField from "./ImageUploadField";
import { formatIndonesianDate } from "@/lib/format";

export function PostsManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    title: string;
    slugUrl: string;
    excerpt: string;
    contentHtml: string;
    thumbnailUrl: string | null;
    category: string;
    status: string;
    metaTitle: string | null;
    metaDescription: string | null;
    publishedAt: string | null;
    createdAt: string;
    authorName?: string | null;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [viewMode, setViewMode] = useState<"list" | "editor">("list");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<"" | "publish" | "draft" | "delete">("");
  const [bulkBusy, setBulkBusy] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [customCategories, setCustomCategories] = useState<string[]>([
    "Berita",
    "Pengumuman",
    "Prestasi",
    "Kajian",
  ]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [slugUrl, setSlugUrl] = useState("");
  const [category, setCategory] = useState("Berita");
  const [excerpt, setExcerpt] = useState("");
  const [contentHtml, setContentHtml] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>(customCategories);
    items.forEach((p) => {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    });
    return Array.from(set);
  }, [customCategories, items]);

  const counts = useMemo(() => {
    let published = 0;
    let draft = 0;
    items.forEach((p) => {
      if (p.status === "published") published += 1;
      else draft += 1;
    });
    return { all: items.length, published, draft };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((p) => {
      if (statusFilter === "published" && p.status !== "published") return false;
      if (statusFilter === "draft" && p.status !== "draft") return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.title} ${p.excerpt} ${p.category} ${p.slugUrl}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, categoryFilter, searchQuery]);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setSlugUrl("");
    setCategory(categories[0] || "Berita");
    setExcerpt("");
    setContentHtml("");
    setThumbnailUrl("");
    setStatus("published");
    setMetaTitle("");
    setMetaDescription("");
  };

  const openCreate = () => {
    reset();
    setViewMode("editor");
  };

  const openEdit = (p: (typeof items)[number]) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlugUrl(p.slugUrl);
    setCategory(p.category || "Berita");
    setExcerpt(p.excerpt);
    setContentHtml(p.contentHtml);
    setThumbnailUrl(p.thumbnailUrl || "");
    setStatus(p.status === "draft" ? "draft" : "published");
    setMetaTitle(p.metaTitle || "");
    setMetaDescription(p.metaDescription || "");
    setViewMode("editor");
  };

  const handleAddQuickCategory = () => {
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (!categories.includes(cleaned)) {
      setCustomCategories((prev) => [...prev, cleaned]);
    }
    setCategory(cleaned);
    setNewCategoryName("");
    onNotify(`Kategori "${cleaned}" ditambahkan ke daftar pilihan.`, "success");
  };

  const savePostWithStatus = async (targetStatus: "published" | "draft") => {
    if (!title.trim() || !excerpt.trim()) {
      onNotify("Judul berita dan ringkasan (excerpt) wajib diisi.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/posts", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          slugUrl,
          category,
          excerpt,
          contentHtml,
          thumbnailUrl,
          status: targetStatus,
          metaTitle,
          metaDescription,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan berita.", "error");
        return;
      }
      reset();
      setViewMode("list");
      onMutated();
      onNotify("Berita berhasil disimpan!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await savePostWithStatus(status);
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
      const res = await fetch("/api/admin/posts", {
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
          ? "Berita terpilih berhasil dihapus."
          : action === "publish"
          ? "Berita terpilih berhasil diterbitkan."
          : "Berita terpilih dipindahkan ke Draft.",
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
      onConfirmDelete(`${selectedIds.length} berita terpilih`, async () => {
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
              {editingId ? "Edit Berita / Artikel" : "Tulis Berita / Artikel Baru"}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setStatus("draft");
                void savePostWithStatus("draft");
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
              {saving ? "Menyimpan..." : editingId ? "Update Berita" : "Terbitkan Berita"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Kolom Kiri Utama: Judul, Ringkasan & Block Editor */}
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:col-span-8">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Judul Berita
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masukkan judul berita atau artikel..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-base font-semibold text-[#064E3B] focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Ringkasan Singkat (Excerpt)
              </label>
              <textarea
                rows={2}
                required
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Tulis 1–2 kalimat ringkasan untuk tampilan daftar berita..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-700 focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Isi Berita / Artikel (Visual Block Editor Gutenberg)
              </label>
              <GutenbergBlockEditor
                value={contentHtml}
                onChange={setContentHtml}
                saving={saving}
                onNotify={onNotify}
                onQuickSave={(target) => {
                  setStatus(target);
                  void savePostWithStatus(target);
                }}
              />
            </div>
          </div>

          {/* Kolom Kanan Sidebar: Status, Kategori, Thumbnail, SEO */}
          <div className="space-y-5 lg:col-span-4">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="border-b border-slate-100 pb-2.5 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Publikasi &amp; Kategori
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Status Terbit
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value === "draft" ? "draft" : "published")
                  }
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-[#064E3B]"
                >
                  <option value="published">Terbitkan (Published)</option>
                  <option value="draft">Simpan Konsep (Draft)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Slug URL (opsional)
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
                label="Gambar Utama (Thumbnail)"
                value={thumbnailUrl}
                onChange={setThumbnailUrl}
                folder="posts"
                onNotify={onNotify}
              />
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
              <h3 className="border-b border-slate-100 pb-2.5 text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                Pengaturan SEO
              </h3>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Meta Title SEO (Opsional)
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
                  Meta Description SEO (Opsional)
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
      {/* Header Judul + Tambah Berita + Kategori Baru */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-xl font-bold text-[#064E3B]">
            Posts (Berita)
          </h2>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D97706] bg-white px-3.5 py-1.5 text-xs font-bold text-[#B45309] shadow-2xs transition hover:bg-[#047857] hover:border-[#047857] hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Berita
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddQuickCategory();
              }
            }}
            placeholder="Kategori baru..."
            className="w-40 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-[#047857] focus:outline-none sm:w-44"
          />
          <button
            type="button"
            onClick={handleAddQuickCategory}
            className="inline-flex items-center gap-1 rounded-lg bg-[#064E3B] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#047857]"
          >
            <Plus className="h-3.5 w-3.5" />
            Kategori
          </button>
        </div>
      </div>

      {/* Box Filter & Tabel List ala WordPress */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs">
        {/* Baris 1: Status Tabs + Search */}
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
              Published ({counts.published})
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
              placeholder="Cari judul atau ringkasan berita..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-xs text-slate-700 focus:border-[#047857] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Baris 2: Bulk Actions + Category Filter + Counter */}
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

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-[#047857] focus:outline-none"
            >
              <option value="all">Semua Kategori ({items.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs font-medium text-slate-500">
            {filteredItems.length} item
          </span>
        </div>

        {/* Tabel Daftar Posts */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-10 py-3 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Pilih semua berita"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#047857]"
                  />
                </th>
                <th className="py-3 pr-4">Judul</th>
                <th className="py-3 pr-4">Penulis</th>
                <th className="py-3 pr-4">Kategori</th>
                <th className="py-3 pr-5">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-xs text-slate-500">
                    Tidak ada berita yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filteredItems.map((p) => {
                  const isPub = p.status === "published";
                  return (
                    <tr
                      key={p.id}
                      className="group transition hover:bg-[#F6F8F7]/80"
                    >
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
                          {p.thumbnailUrl ? (
                            <img
                              src={p.thumbnailUrl}
                              alt={p.title}
                              loading="lazy"
                              decoding="async"
                              className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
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
                            <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                              {p.excerpt}
                            </p>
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
                                    isPub ? "draft" : "publish"
                                  )
                                }
                                className="text-slate-600 hover:text-[#064E3B] hover:underline"
                              >
                                {isPub ? "Jadikan Draft" : "Terbitkan"}
                              </button>
                              <span className="text-slate-300">|</span>
                              <a
                                href={`/berita/${p.slugUrl}`}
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
                                  onConfirmDelete(`berita "${p.title}"`, async () => {
                                    const r = await fetch(`/api/admin/posts?id=${p.id}`, {
                                      method: "DELETE",
                                    });
                                    if (r.ok) {
                                      onMutated();
                                      onNotify("Berita dihapus.", "success");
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
                      <td className="py-3.5 pr-4 align-top text-xs text-slate-600">
                        {p.authorName || "Pengelola Pesantren"}
                      </td>
                      <td className="py-3.5 pr-4 align-top text-xs font-semibold text-[#B45309]">
                        {p.category}
                      </td>
                      <td className="py-3.5 pr-5 align-top text-xs">
                        <span
                          className={`block font-bold ${
                            isPub ? "text-[#047857]" : "text-amber-600"
                          }`}
                        >
                          {isPub ? "Published" : "Draft"}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatIndonesianDate(p.publishedAt || p.createdAt)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-200 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="w-10 py-2.5 pl-5 pr-2">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Pilih semua berita bawah"
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-[#047857]"
                  />
                </th>
                <th className="py-2.5 pr-4">Judul</th>
                <th className="py-2.5 pr-4">Penulis</th>
                <th className="py-2.5 pr-4">Kategori</th>
                <th className="py-2.5 pr-5">Tanggal</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

export function EventsManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    title: string;
    slugUrl: string;
    eventDate: string;
    location: string;
    description: string;
    isPublished: boolean;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setEventDate("");
    setLocation("");
    setDescription("");
    setIsPublished(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/events", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          eventDate,
          location,
          description,
          isPublished,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan agenda.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Agenda kegiatan berhasil disimpan!", "success");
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
          {editingId ? "Edit Agenda Kegiatan" : "Tambah Agenda Kegiatan"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Agenda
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
              Tanggal &amp; Jam
            </label>
            <input
              type="datetime-local"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Lokasi
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Deskripsi Agenda
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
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
            Publikasikan Agenda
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
              {saving ? "Menyimpan..." : editingId ? "Update Agenda" : "Simpan Agenda"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">Daftar Agenda</h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Agenda</th>
                <th className="py-2.5 pr-3">Tanggal</th>
                <th className="py-2.5 pr-3">Lokasi</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((ev) => (
                <tr key={ev.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">{ev.title}</td>
                  <td className="py-2.5 pr-3 text-xs">
                    {formatIndonesianDate(ev.eventDate)}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-slate-500">{ev.location}</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(ev.id);
                          setTitle(ev.title);
                          setEventDate(new Date(ev.eventDate).toISOString().slice(0, 16));
                          setLocation(ev.location);
                          setDescription(ev.description);
                          setIsPublished(ev.isPublished);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(`agenda "${ev.title}"`, async () => {
                            const r = await fetch(`/api/admin/events?id=${ev.id}`, {
                              method: "DELETE",
                            });
                            if (r.ok) {
                              onMutated();
                              onNotify("Agenda dihapus.", "success");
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

export function SchedulesManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    title: string;
    dayOfWeek: string;
    timeRange: string;
    kitabOrTopic: string;
    ustadzName: string;
    location: string;
    sortOrder: number;
    isActive: boolean;
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState("");
  const [timeRange, setTimeRange] = useState("");
  const [kitabOrTopic, setKitabOrTopic] = useState("");
  const [ustadzName, setUstadzName] = useState("");
  const [location, setLocation] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setDayOfWeek("");
    setTimeRange("");
    setKitabOrTopic("");
    setUstadzName("");
    setLocation("");
    setSortOrder(0);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/schedules", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          dayOfWeek,
          timeRange,
          kitabOrTopic,
          ustadzName,
          location,
          sortOrder,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan jadwal.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Jadwal pengajian rutin disimpan!", "success");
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
          {editingId ? "Edit Jadwal Pengajian Rutin" : "Tambah Jadwal Pengajian Rutin"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Pengajian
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
              Hari Pelaksanaan
            </label>
            <input
              type="text"
              required
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value)}
              placeholder="Mis: Senin - Kamis / Ahad Pagi"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Jam
            </label>
            <input
              type="text"
              required
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              placeholder="Mis: 19.30 - 21.00 WIB"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Kitab / Materi Kajian
            </label>
            <input
              type="text"
              required
              value={kitabOrTopic}
              onChange={(e) => setKitabOrTopic(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Pengampu (Ustadz/Kiai)
            </label>
            <input
              type="text"
              value={ustadzName}
              onChange={(e) => setUstadzName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Lokasi Majelis
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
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
              {saving ? "Menyimpan..." : editingId ? "Update Jadwal" : "Simpan Jadwal"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Jadwal Pengajian Rutin
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Pengajian</th>
                <th className="py-2.5 pr-3">Hari &amp; Jam</th>
                <th className="py-2.5 pr-3">Kitab</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((sch) => (
                <tr key={sch.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">{sch.title}</td>
                  <td className="py-2.5 pr-3 text-xs">
                    {sch.dayOfWeek} • {sch.timeRange}
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-slate-500">{sch.kitabOrTopic}</td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(sch.id);
                          setTitle(sch.title);
                          setDayOfWeek(sch.dayOfWeek);
                          setTimeRange(sch.timeRange);
                          setKitabOrTopic(sch.kitabOrTopic);
                          setUstadzName(sch.ustadzName);
                          setLocation(sch.location);
                          setSortOrder(sch.sortOrder);
                          setIsActive(sch.isActive);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(`jadwal "${sch.title}"`, async () => {
                            const r = await fetch(`/api/admin/schedules?id=${sch.id}`, {
                              method: "DELETE",
                            });
                            if (r.ok) {
                              onMutated();
                              onNotify("Jadwal dihapus.", "success");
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

export function GalleriesManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{ id: number; title: string; imageUrl: string; category: string }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Kegiatan Santri");
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      onNotify("Pilih atau unggah foto terlebih dahulu.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, imageUrl }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menambah galeri.", "error");
        return;
      }
      setTitle("");
      setImageUrl("");
      onMutated();
      onNotify("Foto berhasil ditambahkan ke galeri!", "success");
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
          Tambah Dokumentasi Foto Galeri
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Keterangan Foto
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
              Kategori Galeri
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>
        <ImageUploadField
          label="File Foto Kegiatan"
          value={imageUrl}
          onChange={setImageUrl}
          folder="gallery"
          onNotify={onNotify}
        />
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan ke Galeri"}
          </button>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((g) => (
          <div
            key={g.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs"
          >
            <img src={g.imageUrl} alt={g.title} className="h-36 w-full object-cover" />
            <div className="p-3">
              <span className="text-[10px] font-bold uppercase text-[#B45309]">
                {g.category}
              </span>
              <p className="mt-0.5 line-clamp-2 text-xs font-semibold text-[#064E3B]">
                {g.title}
              </p>
              <button
                type="button"
                onClick={() =>
                  onConfirmDelete(`foto "${g.title}"`, async () => {
                    const r = await fetch(`/api/admin/galleries?id=${g.id}`, {
                      method: "DELETE",
                    });
                    if (r.ok) {
                      onMutated();
                      onNotify("Foto galeri dihapus.", "success");
                    }
                  })
                }
                className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
              >
                <Trash2 className="h-3 w-3" /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

