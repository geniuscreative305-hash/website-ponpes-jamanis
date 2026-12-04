"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Crop,
  Maximize2,
  RotateCw,
  RotateCcw,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export type FramePresetId =
  | "hero"
  | "landscape"
  | "gallery"
  | "square"
  | "portrait"
  | "free";

interface FramePreset {
  id: FramePresetId;
  label: string;
  ratio: number | null;
}

const FRAME_PRESETS: FramePreset[] = [
  { id: "hero", label: "Hero (16:7)", ratio: 16 / 7 },
  { id: "landscape", label: "Landscape (16:9)", ratio: 16 / 9 },
  { id: "gallery", label: "Galeri (4:3)", ratio: 4 / 3 },
  { id: "square", label: "Persegi (1:1)", ratio: 1 },
  { id: "portrait", label: "Portrait (3:4)", ratio: 3 / 4 },
  { id: "free", label: "Asli (Penuh)", ratio: null },
];

export function resolveDefaultPreset(
  folder?: string,
  isFavicon?: boolean,
  blockType?: string
): FramePresetId {
  if (isFavicon || folder === "brand") return "square";
  if (folder === "hero") return "hero";
  if (folder === "gallery") return "gallery";
  if (folder === "asatidz") return "portrait";
  if (folder === "editor") {
    if (blockType === "gallery") return "gallery";
    if (blockType === "cover" || blockType === "media_text") return "landscape";
    return "free";
  }
  return "landscape";
}

interface ImageCropModalProps {
  open: boolean;
  file: File | null;
  sourceUrl?: string | null;
  defaultPreset?: FramePresetId;
  maxExportWidth?: number;
  preservePng?: boolean;
  onCancel: () => void;
  onConfirmFile: (croppedFile: File) => Promise<void> | void;
  onUseOriginal?: (originalFile: File) => Promise<void> | void;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export default function ImageCropModal({
  open,
  file,
  sourceUrl,
  defaultPreset = "landscape",
  maxExportWidth = 1400,
  preservePng = false,
  onCancel,
  onConfirmFile,
  onUseOriginal,
}: ImageCropModalProps) {
  const [preset, setPreset] = useState<FramePresetId>(defaultPreset);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  // Posisi fokus ternormalisasi di rentang [-1, 1] terhadap batas gerak gambar di dalam bingkai
  const [normX, setNormX] = useState(0);
  const [normY, setNormY] = useState(0);

  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [imgError, setImgError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>({
    w: 520,
    h: 292,
  });

  const dragRef = useRef<{
    startX: number;
    startY: number;
    startNormX: number;
    startNormY: number;
  } | null>(null);

  // Sinkronkan preset default setiap modal dibuka
  useEffect(() => {
    if (!open) return;
    setPreset(defaultPreset);
    setZoom(1);
    setRotation(0);
    setNormX(0);
    setNormY(0);
    setImgError(null);
    setNaturalSize(null);
  }, [open, defaultPreset, file, sourceUrl]);

  // Kelola URL gambar (File lokal vs URL terpasang)
  useEffect(() => {
    if (!open) {
      setImgSrc(null);
      return;
    }
    if (file) {
      const objUrl = URL.createObjectURL(file);
      setImgSrc(objUrl);
      return () => URL.revokeObjectURL(objUrl);
    }
    if (sourceUrl) {
      setImgSrc(sourceUrl);
    }
  }, [open, file, sourceUrl]);

  const rotatedDims = useMemo(() => {
    if (!naturalSize) return { w: 1200, h: 675 };
    const swapped = rotation % 180 !== 0;
    return swapped
      ? { w: naturalSize.h, h: naturalSize.w }
      : { w: naturalSize.w, h: naturalSize.h };
  }, [naturalSize, rotation]);

  const activeRatio = useMemo(() => {
    const selected = FRAME_PRESETS.find((p) => p.id === preset);
    if (selected?.ratio) return selected.ratio;
    return rotatedDims.w / Math.max(1, rotatedDims.h);
  }, [preset, rotatedDims]);

  // Hitung dimensi kotak viewport presisi di dalam area modal
  useEffect(() => {
    if (!open) return;
    const updateSize = () => {
      const maxW = Math.min(560, typeof window !== "undefined" ? window.innerWidth - 64 : 560);
      const maxH = typeof window !== "undefined" && window.innerHeight < 760 ? 270 : 340;
      let w = maxW;
      let h = w / activeRatio;
      if (h > maxH) {
        h = maxH;
        w = h * activeRatio;
      }
      setViewportSize({
        w: Math.max(120, Math.round(w)),
        h: Math.max(100, Math.round(h)),
      });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [open, activeRatio]);

  // Hitung skala cover & batas geser pixel pada viewport preview
  const previewMetrics = useMemo(() => {
    const viewW = viewportSize.w;
    const viewH = viewportSize.h;
    const baseCoverScale = Math.max(viewW / rotatedDims.w, viewH / rotatedDims.h);
    const effScale = baseCoverScale * zoom;
    const drawRotW = rotatedDims.w * effScale;
    const drawRotH = rotatedDims.h * effScale;
    const maxPanX = Math.max(0, (drawRotW - viewW) / 2);
    const maxPanY = Math.max(0, (drawRotH - viewH) / 2);
    const pxX = clamp(normX, -1, 1) * maxPanX;
    const pxY = clamp(normY, -1, 1) * maxPanY;
    const unrotW = (naturalSize?.w || rotatedDims.w) * effScale;
    const unrotH = (naturalSize?.h || rotatedDims.h) * effScale;
    return {
      maxPanX,
      maxPanY,
      pxX,
      pxY,
      unrotW,
      unrotH,
    };
  }, [viewportSize, rotatedDims, naturalSize, zoom, normX, normY]);

  if (!open) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!naturalSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startNormX: normX,
      startNormY: normY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const nextX =
      previewMetrics.maxPanX > 0.5
        ? clamp(dragRef.current.startNormX + dx / previewMetrics.maxPanX, -1, 1)
        : 0;
    const nextY =
      previewMetrics.maxPanY > 0.5
        ? clamp(dragRef.current.startNormY + dy / previewMetrics.maxPanY, -1, 1)
        : 0;
    setNormX(nextX);
    setNormY(nextY);
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setNormX(0);
    setNormY(0);
  };

  const handleConfirmCrop = async () => {
    const imgEl = imgRef.current;
    if (!imgEl || !naturalSize) return;

    setExporting(true);
    setImgError(null);
    try {
      const targetOutW = Math.min(
        maxExportWidth,
        Math.max(400, Math.round(rotatedDims.w))
      );
      const outW =
        preset === "square" && maxExportWidth < 600
          ? Math.min(maxExportWidth, rotatedDims.w)
          : targetOutW;
      const outH = Math.max(120, Math.round(outW / activeRatio));

      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setImgError("Browser tidak mendukung pemrosesan canvas.");
        return;
      }

      const outBaseScale = Math.max(outW / rotatedDims.w, outH / rotatedDims.h);
      const outEffScale = outBaseScale * zoom;
      const outRotW = rotatedDims.w * outEffScale;
      const outRotH = rotatedDims.h * outEffScale;
      const outMaxPanX = Math.max(0, (outRotW - outW) / 2);
      const outMaxPanY = Math.max(0, (outRotH - outH) / 2);
      const dx = clamp(normX, -1, 1) * outMaxPanX;
      const dy = clamp(normY, -1, 1) * outMaxPanY;

      ctx.clearRect(0, 0, outW, outH);
      ctx.save();
      ctx.translate(outW / 2 + dx, outH / 2 + dy);
      ctx.rotate((rotation * Math.PI) / 180);
      const drawW = imgEl.naturalWidth * outEffScale;
      const drawH = imgEl.naturalHeight * outEffScale;
      ctx.drawImage(imgEl, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      const usePng =
        preservePng &&
        ((file && file.type === "image/png") ||
          (!file && sourceUrl?.toLowerCase().includes(".png")));
      const mimeType = usePng ? "image/png" : "image/webp";
      const ext = usePng ? "png" : "webp";

      const blob = await new Promise<Blob | null>((resolve) => {
        try {
          canvas.toBlob((b) => resolve(b), mimeType, usePng ? undefined : 0.88);
        } catch {
          resolve(null);
        }
      });

      if (!blob) {
        setImgError(
          "Gagal memotong gambar ini (kemungkinan pembatasan CORS pada URL eksternal). Silakan unggah ulang file dari perangkat Anda."
        );
        return;
      }

      const rawBase = file
        ? file.name.replace(/\.[^.]+$/, "")
        : "frame-edited";
      const resultFile = new File([blob], `${rawBase}.${ext}`, {
        type: mimeType,
        lastModified: Date.now(),
      });

      await onConfirmFile(resultFile);
    } catch {
      setImgError("Terjadi kesalahan saat memproses frame gambar.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editor Frame & Crop Gambar"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs sm:p-5"
      onClick={onCancel}
    >
      <div
        className="flex max-h-[95vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-emerald-900/20 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-[#064E3B] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400/20 text-amber-300">
              <Crop className="h-4 w-4" />
            </span>
            <div>
              <h3 className="font-serif text-base font-bold leading-tight">
                Atur Frame &amp; Posisi Gambar
              </h3>
              <p className="text-[11px] text-emerald-100/85">
                Geser foto untuk mengatur bagian yang tampil di website
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup editor frame"
            className="rounded-lg p-1.5 text-emerald-100 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Pilihan Rasio Frame */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 bg-[#F6F8F7] px-5 py-2.5">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Rasio Frame:
          </span>
          {FRAME_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPreset(p.id);
                setNormX(0);
                setNormY(0);
              }}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                preset === p.id
                  ? "bg-[#047857] text-white shadow-2xs"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-[#047857] hover:text-[#047857]"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Area Preview Bingkai Interaktif */}
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto bg-slate-900/95 p-4 sm:p-6">
          {imgError && (
            <div className="mb-3 w-full rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {imgError}
            </div>
          )}

          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              width: viewportSize.w,
              height: viewportSize.h,
            }}
            className="relative cursor-grab touch-none overflow-hidden rounded-xl border-2 border-amber-400 bg-slate-950 shadow-xl active:cursor-grabbing"
          >
            {imgSrc && (
              <img
                ref={imgRef}
                src={imgSrc}
                alt="Preview frame gambar"
                crossOrigin={file ? undefined : "anonymous"}
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  setNaturalSize({
                    w: target.naturalWidth || 800,
                    h: target.naturalHeight || 600,
                  });
                  setImgError(null);
                }}
                onError={() =>
                  setImgError(
                    "Gambar gagal dimuat untuk editor frame. Pastikan URL valid atau unggah file langsung dari perangkat."
                  )
                }
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: previewMetrics.unrotW,
                  height: previewMetrics.unrotH,
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(calc(-50% + ${previewMetrics.pxX}px), calc(-50% + ${previewMetrics.pxY}px)) rotate(${rotation}deg)`,
                }}
                className="select-none"
              />
            )}

            {/* Grid Rule of Thirds (3x3) agar admin mudah memposisikan subjek */}
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div
                  key={idx}
                  className="border border-white/20"
                />
              ))}
            </div>

            <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/65 px-3 py-1 text-[10px] font-semibold tracking-wide text-white backdrop-blur-xs">
              Seret foto untuk menggeser area tampil
            </div>
          </div>

          {/* Kontrol Zoom & Putar */}
          <div className="mt-4 flex w-full max-w-lg flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-800/80 px-4 py-2.5 text-white">
            <div className="flex flex-1 items-center gap-2.5 min-w-[190px]">
              <ZoomOut className="h-4 w-4 shrink-0 text-slate-300" />
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom gambar"
                className="w-full accent-amber-400"
              />
              <ZoomIn className="h-4 w-4 shrink-0 text-slate-300" />
              <span className="w-11 text-right text-xs font-bold text-amber-300">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Putar 90°
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Footer Tombol Aksi */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-5 py-3.5">
          <div>
            {file && onUseOriginal && (
              <button
                type="button"
                disabled={exporting}
                onClick={() => void onUseOriginal(file)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                Upload Asli Tanpa Potong
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={exporting}
              onClick={onCancel}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={exporting || !naturalSize}
              onClick={() => void handleConfirmCrop()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#064E3B] disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <Upload className="h-3.5 w-3.5 animate-pulse" />
                  Memproses &amp; Mengunggah...
                </>
              ) : (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Terapkan Frame &amp; Upload
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

