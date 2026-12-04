"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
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
  }>;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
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

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setSlugUrl("");
    setCategory("Berita");
    setExcerpt("");
    setContentHtml("");
    setThumbnailUrl("");
    setStatus("published");
    setMetaTitle("");
    setMetaDescription("");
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

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Berita / Artikel" : "Tulis Berita / Artikel Baru"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Judul Berita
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
              Kategori
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="Berita">Berita</option>
              <option value="Pengumuman">Pengumuman</option>
              <option value="Prestasi">Prestasi</option>
              <option value="Kajian">Kajian</option>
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
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Ringkasan Singkat (Excerpt)
            </label>
            <input
              type="text"
              required
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Gambar Utama (Thumbnail)"
          value={thumbnailUrl}
          onChange={setThumbnailUrl}
          folder="posts"
          onNotify={onNotify}
        />

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase text-slate-600">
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Meta Title SEO (Opsional)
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
              Meta Description SEO (Opsional)
            </label>
            <input
              type="text"
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold uppercase text-slate-600">Status:</label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value === "draft" ? "draft" : "published")
              }
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#064E3B]"
            >
              <option value="published">Terbitkan (Published)</option>
              <option value="draft">Simpan Konsep (Draft)</option>
            </select>
          </div>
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
              {saving ? "Menyimpan..." : editingId ? "Update Berita" : "Terbitkan Berita"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Berita &amp; Artikel
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Judul</th>
                <th className="py-2.5 pr-3">Kategori</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3">Tanggal</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((p) => (
                <tr key={p.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">{p.title}</td>
                  <td className="py-2.5 pr-3 text-xs">{p.category}</td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        p.status === "published"
                          ? "bg-emerald-50 text-[#047857]"
                          : "bg-amber-50 text-[#B45309]"
                      }`}
                    >
                      {p.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-xs text-slate-500">
                    {formatIndonesianDate(p.publishedAt || p.createdAt)}
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setTitle(p.title);
                          setSlugUrl(p.slugUrl);
                          setCategory(p.category);
                          setExcerpt(p.excerpt);
                          setContentHtml(p.contentHtml);
                          setThumbnailUrl(p.thumbnailUrl || "");
                          setStatus(p.status === "draft" ? "draft" : "published");
                          setMetaTitle(p.metaTitle || "");
                          setMetaDescription(p.metaDescription || "");
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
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

