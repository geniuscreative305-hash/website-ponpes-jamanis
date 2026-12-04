"use client";

import React, { useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import ImageUploadField from "./ImageUploadField";

export interface HeroSlideRow {
  id: number;
  badgeText: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  cta1Text: string;
  cta1Url: string;
  cta2Text: string;
  cta2Url: string;
  orderIndex: number;
  isActive: boolean;
}

export default function HeroSlidesManager({
  items,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: HeroSlideRow[];
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [badgeText, setBadgeText] = useState("Babakan Jamanis Parigi");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [cta1Text, setCta1Text] = useState("Info Pendaftaran Santri Baru");
  const [cta1Url, setCta1Url] = useState("/info-psb");
  const [cta2Text, setCta2Text] = useState("Jelajahi Jenjang Pendidikan");
  const [cta2Url, setCta2Url] = useState("#lembaga");
  const [orderIndex, setOrderIndex] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setBadgeText("Babakan Jamanis Parigi");
    setTitle("");
    setSubtitle("");
    setImageUrl("");
    setCta1Text("Info Pendaftaran Santri Baru");
    setCta1Url("/info-psb");
    setCta2Text("Jelajahi Jenjang Pendidikan");
    setCta2Url("#lembaga");
    setOrderIndex(0);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      onNotify("Unggah atau isi URL gambar latar slide terlebih dahulu.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/hero-slides", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          badgeText,
          title,
          subtitle,
          imageUrl,
          cta1Text,
          cta1Url,
          cta2Text,
          cta2Url,
          orderIndex,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan hero slide.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Slide hero beranda berhasil disimpan!", "success");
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
          {editingId ? "Edit Slide Hero Beranda" : "Tambah Slide Hero Baru"}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Teks Badge / Lencana
            </label>
            <input
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Judul Utama Slide
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase text-slate-600">
              Subjudul / Keterangan Singkat
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Urutan Tampil
            </label>
            <input
              type="number"
              value={orderIndex}
              onChange={(e) => setOrderIndex(Number(e.target.value))}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ImageUploadField
          label="Foto Latar Hero Slide"
          value={imageUrl}
          onChange={setImageUrl}
          folder="hero"
          onNotify={onNotify}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Teks CTA #1 (Emas)
            </label>
            <input
              type="text"
              value={cta1Text}
              onChange={(e) => setCta1Text(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Link CTA #1
            </label>
            <input
              type="text"
              value={cta1Url}
              onChange={(e) => setCta1Url(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Teks CTA #2
            </label>
            <input
              type="text"
              value={cta2Text}
              onChange={(e) => setCta2Text(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Link CTA #2
            </label>
            <input
              type="text"
              value={cta2Url}
              onChange={(e) => setCta2Url(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#047857]"
            />
            Aktifkan Slide di Beranda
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
              {saving ? "Menyimpan..." : editingId ? "Update Slide" : "Tambah Slide"}
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((slide) => (
          <div
            key={slide.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
          >
            <div className="relative h-40 bg-[#064E3B]">
              <img
                src={slide.imageUrl}
                alt={slide.title}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#064E3B]/90 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-300">
                #{slide.orderIndex} • {slide.isActive ? "Aktif" : "Non-Aktif"}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                {slide.badgeText}
              </span>
              <h3 className="mt-1 font-serif text-base font-bold text-[#064E3B]">
                {slide.title}
              </h3>
              <p className="mt-1 flex-1 line-clamp-2 text-xs text-slate-500">
                {slide.subtitle}
              </p>
              <div className="mt-3 flex justify-end gap-1.5 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(slide.id);
                    setBadgeText(slide.badgeText);
                    setTitle(slide.title);
                    setSubtitle(slide.subtitle);
                    setImageUrl(slide.imageUrl);
                    setCta1Text(slide.cta1Text);
                    setCta1Url(slide.cta1Url);
                    setCta2Text(slide.cta2Text);
                    setCta2Url(slide.cta2Url);
                    setOrderIndex(slide.orderIndex);
                    setIsActive(slide.isActive);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onConfirmDelete(`slide "${slide.title}"`, async () => {
                      const r = await fetch(`/api/admin/hero-slides?id=${slide.id}`, {
                        method: "DELETE",
                      });
                      if (r.ok) {
                        onMutated();
                        onNotify("Hero slide dihapus.", "success");
                      }
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

