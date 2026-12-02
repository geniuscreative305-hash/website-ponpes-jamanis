"use client";

import React, { useState } from "react";
import { Check, Copy, RotateCcw, Share2 } from "lucide-react";

interface ArticleReaderClientProps {
  title: string;
  contentHtml: string;
}

export default function ArticleReaderClient({
  title,
  contentHtml,
}: ArticleReaderClientProps) {
  const [fontSize, setFontSize] = useState(17);
  const [copied, setCopied] = useState(false);

  const handleDecrease = () => setFontSize((prev) => Math.max(14, prev - 2));
  const handleIncrease = () => setFontSize((prev) => Math.min(26, prev + 2));
  const handleReset = () => setFontSize(17);

  const handleShareWhatsapp = () => {
    if (typeof window === "undefined") return;
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${title} — Pondok Pesantren Riyadlushorfi Wal Mantiq`);
    window.open(`https://wa.me/?text=${text}%20${url}`, "_blank", "noopener,noreferrer");
  };

  const handleCopyLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      {/* Toolbar Mode Baca Nyaman & Bagikan */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-900/10 bg-[#F6F8F7] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
            Mode Baca Nyaman:
          </span>
          <div className="inline-flex items-center overflow-hidden rounded-lg border border-emerald-900/15 bg-white">
            <button
              type="button"
              onClick={handleDecrease}
              title="Perkecil ukuran huruf"
              className="px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-[#047857]"
            >
              A-
            </button>
            <span className="border-x border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-500">
              {fontSize}px
            </span>
            <button
              type="button"
              onClick={handleIncrease}
              title="Perbesar ukuran huruf"
              className="px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-[#047857]"
            >
              A+
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset ukuran huruf"
              className="border-l border-slate-200 px-2.5 py-1.5 text-xs text-slate-500 transition hover:bg-emerald-50 hover:text-[#047857]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareWhatsapp}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#064E3B]"
          >
            <Share2 className="h-3.5 w-3.5" />
            Bagikan WA
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-[#047857]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#047857]" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Salin Tautan
              </>
            )}
          </button>
        </div>
      </div>

      {/* Konten Artikel dengan Skala Font Dinamis */}
      <div
        className="editorial-prose"
        style={{ fontSize: `${fontSize}px` }}
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
    </div>
  );
}

