"use client";

import React, { useState } from "react";
import { Crop, Loader2, Upload } from "lucide-react";
import ImageCropModal, {
  FramePresetId,
  resolveDefaultPreset,
} from "./ImageCropModal";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  isFavicon?: boolean;
  defaultPreset?: FramePresetId;
  onNotify?: (msg: string, type?: "success" | "error") => void;
}

async function compressImageBeforeUpload(file: File, maxDim = 1600): Promise<File> {
  if (
    typeof window === "undefined" ||
    file.type === "image/svg+xml" ||
    file.type === "image/x-icon" ||
    file.type === "image/vnd.microsoft.icon" ||
    file.size <= 220 * 1024
  ) {
    return file;
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objectUrl);
            if (!blob || blob.size >= file.size) {
              resolve(file);
              return;
            }
            const baseName = file.name.replace(/\.[^.]+$/, "");
            resolve(
              new File([blob], `${baseName}.webp`, {
                type: "image/webp",
                lastModified: Date.now(),
              })
            );
          },
          "image/webp",
          0.84
        );
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export default function ImageUploadField({
  label,
  value,
  onChange,
  folder = "media",
  isFavicon = false,
  defaultPreset,
  onNotify,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [cropState, setCropState] = useState<{
    file: File | null;
    sourceUrl: string | null;
  } | null>(null);

  const uploadProcessedFile = async (fileToUpload: File, shouldCompressRaw = false) => {
    setUploading(true);
    try {
      const finalFile =
        shouldCompressRaw && !isFavicon
          ? await compressImageBeforeUpload(fileToUpload, folder === "hero" ? 1920 : 1400)
          : fileToUpload;

      if (finalFile.size > 2 * 1024 * 1024) {
        onNotify?.("Ukuran gambar setelah kompresi masih melebihi batas 2 MB.", "error");
        return;
      }

      const formData = new FormData();
      formData.append("file", finalFile);
      formData.append("folder", folder);
      formData.append("isFavicon", isFavicon ? "true" : "false");

      const res = await fetch("/api/upload/image", {
        method: "POST",
        body: formData,
      });
      const rawText = await res.text();
      let json: { ok?: boolean; data?: { url?: string }; error?: string } | null = null;
      try {
        json = rawText ? JSON.parse(rawText) : null;
      } catch {
        json = null;
      }

      if (!res.ok || !json || !json.ok || !json.data?.url) {
        onNotify?.(
          json?.error || `Gagal mengunggah gambar (HTTP ${res.status}).`,
          "error"
        );
        return;
      }
      onChange(json.data.url);
      setCropState(null);
      onNotify?.("Gambar berhasil diunggah ke CDN Vercel Blob.", "success");
    } catch {
      onNotify?.("Kesalahan jaringan saat mengunggah gambar.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      onNotify?.("Ukuran gambar awal terlalu besar (maksimal 5 MB sebelum diatur frame).", "error");
      return;
    }

    // File vektor SVG & ikon ICO langsung diunggah apa adanya tanpa crop canvas
    if (
      file.type === "image/svg+xml" ||
      file.type === "image/x-icon" ||
      file.type === "image/vnd.microsoft.icon"
    ) {
      await uploadProcessedFile(file, false);
      return;
    }

    setCropState({ file, sourceUrl: null });
  };

  const resolvedPreset =
    defaultPreset || resolveDefaultPreset(folder, isFavicon);
  const canEditExistingFrame =
    Boolean(value && value.trim()) &&
    !value.toLowerCase().includes(".svg") &&
    !value.toLowerCase().includes(".ico");

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {value && (
          <img
            src={value}
            alt={label}
            className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-cover"
          />
        )}
        <div className="flex flex-1 flex-wrap gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... atau https://..."
            className="min-w-[180px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-[#047857] focus:outline-none"
          />
          {canEditExistingFrame && (
            <button
              type="button"
              disabled={uploading}
              onClick={() => setCropState({ file: null, sourceUrl: value.trim() })}
              title="Atur ulang posisi & frame gambar ini"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#047857]/30 bg-emerald-50/70 px-3 py-2 text-xs font-semibold text-[#064E3B] transition hover:bg-emerald-100 disabled:opacity-50"
            >
              <Crop className="h-3.5 w-3.5 text-[#047857]" />
              Atur Frame
            </button>
          )}
          <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#064E3B]">
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Mengunggah...
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5" />
                Upload File
              </>
            )}
            <input
              type="file"
              accept={isFavicon ? ".png,.jpg,.jpeg,.webp,.ico,.svg" : ".png,.jpg,.jpeg,.webp"}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
      <p className="text-[11px] text-slate-400">
        {isFavicon
          ? "Format WebP/PNG/JPG/ICO/SVG aman, maksimal 2 MB."
          : "Otomatis membuka Editor Frame sebelum unggah • Format WebP/PNG/JPG."}
      </p>

      <ImageCropModal
        open={cropState !== null}
        file={cropState?.file ?? null}
        sourceUrl={cropState?.sourceUrl ?? null}
        defaultPreset={resolvedPreset}
        maxExportWidth={
          isFavicon ? 256 : folder === "hero" ? 1600 : folder === "brand" ? 640 : 1400
        }
        preservePng={isFavicon || folder === "brand"}
        onCancel={() => setCropState(null)}
        onConfirmFile={(croppedFile) => uploadProcessedFile(croppedFile, false)}
        onUseOriginal={(origFile) => uploadProcessedFile(origFile, true)}
      />
    </div>
  );
}

