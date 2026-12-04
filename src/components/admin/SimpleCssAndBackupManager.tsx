"use client";

import React, { useEffect, useState } from "react";
import { Code2, Download, Loader2, Save, Upload } from "lucide-react";

const CSS_PRESETS = [
  {
    label: "Rata Kanan-Kiri Artikel",
    code: "main p, .editorial-prose p {\n  text-align: justify;\n}",
  },
  {
    label: "Judul Hero Lebih Besar",
    code: "section h1 {\n  letter-spacing: -0.02em;\n}",
  },
  {
    label: "Sudut Kartu Lebih Halus",
    code: ".rounded-2xl {\n  border-radius: 1.25rem;\n}",
  },
];

export function SimpleCssManager({
  initialCss,
  onSaved,
  onNotify,
}: {
  initialCss: string;
  onSaved: (nextCss: string) => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
}) {
  const [css, setCss] = useState(initialCss || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCss(initialCss || "");
  }, [initialCss]);

  const hasTypoTeks = /\bteks-align\b/i.test(css);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hasTypoTeks) {
      onNotify("Periksa kembali: gunakan properti CSS 'text-align' (bukan 'teks-align').", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customCss: css }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan Simple CSS.", "error");
        return;
      }
      onSaved(json.data.customCss || "");
      onNotify("Simple CSS kustom berhasil disimpan & disuntikkan ke halaman publik!", "success");
    } catch {
      onNotify("Kesalahan jaringan saat menyimpan CSS.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
    >
      <div className="flex items-center gap-2.5">
        <div className="rounded-xl bg-emerald-50 p-2.5 text-[#064E3B]">
          <Code2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-serif text-lg font-bold text-[#064E3B]">
            Simple CSS Kustom
          </h2>
          <p className="text-xs text-slate-500">
            Sesuaikan tampilan halaman publik secara aman tanpa menyentuh kode sumber. Disimpan di Neon PostgreSQL dan disanitasi otomatis.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Sisipkan Contoh Cepat:
        </span>
        {CSS_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setCss((prev) => (prev ? `${prev}\n\n${preset.code}` : preset.code))}
            className="rounded-lg border border-emerald-900/15 bg-[#F6F8F7] px-2.5 py-1 text-xs font-semibold text-[#064E3B] hover:bg-emerald-50"
          >
            + {preset.label}
          </button>
        ))}
      </div>

      {hasTypoTeks && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-[#B45309]">
          Terdeteksi typo <code>teks-align</code> — properti CSS yang valid adalah <code>text-align</code>.
        </div>
      )}

      <textarea
        rows={14}
        value={css}
        onChange={(e) => setCss(e.target.value)}
        placeholder={`/* Contoh CSS kustom aman:\nheader { box-shadow: 0 2px 12px rgba(6, 78, 59, 0.08); }\n*/`}
        className="w-full rounded-xl border border-slate-300 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-200 focus:border-[#047857] focus:outline-none"
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Menyimpan CSS..." : "Simpan & Terapkan CSS"}
        </button>
      </div>
    </form>
  );
}

export function BackupRestoreManager({
  onNotify,
  onRestored,
}: {
  onNotify: (msg: string, type?: "success" | "error") => void;
  onRestored: () => void;
}) {
  const [exporting, setExporting] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/admin/backup");
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal mengekspor cadangan data.", "error");
        return;
      }
      const blob = new Blob([JSON.stringify(json.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `backup-cms-riyadlushorfi-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onNotify("Cadangan JSON lengkap berhasil diunduh!", "success");
    } catch {
      onNotify("Gagal membuat file backup.", "error");
    } finally {
      setExporting(false);
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRestoring(true);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await fetch("/api/admin/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal memulihkan data dari file JSON.", "error");
        return;
      }
      onRestored();
      onNotify(
        `Restore non-destruktif selesai (${json.data.restoredCounts} entri diproses).`,
        "success"
      );
    } catch {
      onNotify("File JSON tidak valid atau rusak.", "error");
    } finally {
      setRestoring(false);
      e.target.value = "";
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Ekspor Backup JSON
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Unduh salinan lengkap seluruh konten pesantren (Pengaturan Situs, Hero Slides, Menu Navigasi, Halaman Dinamis, Lembaga, Berita, Agenda, Jadwal Pengajian, Asatidz, Galeri, dan Dokumen) ke format JSON terstruktur.
        </p>
        <button
          type="button"
          disabled={exporting}
          onClick={handleExport}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
        >
          {exporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {exporting ? "Menyiapkan Backup..." : "Unduh Backup JSON"}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          Restore Data dari File JSON
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Pulihkan data dari arsip JSON cadangan secara aman (mode non-destruktif: menyisipkan data yang belum ada tanpa menghapus data berjalan).
        </p>
        <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#B45309] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#92400e]">
          {restoring ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {restoring ? "Memulihkan Data..." : "Pilih File Backup (.json)"}
          <input
            type="file"
            accept="application/json,.json"
            onChange={handleRestoreFile}
            disabled={restoring}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}

