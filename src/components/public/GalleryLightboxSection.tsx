"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, PlayCircle, X } from "lucide-react";
import { extractYoutubeEmbedUrl } from "@/lib/format";
import SmartImage from "./SmartImage";

export interface GalleryItem {
  id: number;
  title: string;
  imageUrl: string;
  category: string;
}

interface GalleryLightboxSectionProps {
  galleries: GalleryItem[];
  videoProfilUrl: string | null;
}

export default function GalleryLightboxSection({
  galleries,
  videoProfilUrl,
}: GalleryLightboxSectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const embedUrl = extractYoutubeEmbedUrl(videoProfilUrl);

  const currentItem = selectedIndex !== null ? galleries[selectedIndex] : null;

  return (
    <div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Kisi Foto Galeri (Lightbox) */}
        <div className={embedUrl ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-serif text-xl font-bold text-[#064E3B]">
              Dokumentasi Kegiatan Santri
            </h3>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
              Klik foto untuk memperbesar
            </span>
          </div>

          {galleries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-slate-500">
              Belum ada dokumentasi foto yang diunggah.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {galleries.slice(0, 6).map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="group relative aspect-4/3 overflow-hidden rounded-xl border border-emerald-900/10 bg-[#064E3B] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2"
                >
                  <SmartImage
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col justify-between bg-linear-to-t from-black/75 via-black/10 to-transparent p-3 opacity-90 transition group-hover:opacity-100">
                    <div className="flex justify-end">
                      <span className="rounded-full bg-white/90 p-1.5 text-[#064E3B] opacity-0 shadow-xs transition group-hover:opacity-100">
                        <Expand className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div>
                      <span className="inline-block rounded bg-[#B45309] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {item.category}
                      </span>
                      <p className="mt-1 line-clamp-2 text-xs font-medium text-white">
                        {item.title}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pemutar Video Profil Pesantren */}
        {embedUrl && (
          <div className="lg:col-span-5">
            <div className="mb-4 flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-[#047857]" />
              <h3 className="font-serif text-xl font-bold text-[#064E3B]">
                Video Profil Pesantren
              </h3>
            </div>
            <div className="overflow-hidden rounded-2xl border border-emerald-900/15 bg-slate-950 shadow-sm">
              <div className="aspect-video w-full">
                <iframe
                  src={embedUrl}
                  title="Video Profil Pondok Pesantren Riyadlushorfi Wal Mantiq"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="h-full w-full border-0"
                />
              </div>
              <div className="bg-white p-4">
                <p className="text-sm font-semibold text-[#064E3B]">
                  Mengenal Lebih Dekat Pondok Pesantren Riyadlushorfi Wal Mantiq
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Suasana lingkungan pendidikan, pengajian kitab kuning, dan aktivitas santri di Babakan Jamanis Parigi.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Lightbox */}
      {currentItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                  {currentItem.category}
                </span>
                <h4 className="text-sm font-semibold sm:text-base">{currentItem.title}</h4>
              </div>
              <button
                type="button"
                aria-label="Tutup lightbox"
                onClick={() => setSelectedIndex(null)}
                className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[75vh] items-center justify-center bg-black">
              <SmartImage
                src={currentItem.imageUrl}
                alt={currentItem.title}
                width={1200}
                height={800}
                priority
                sizes="(max-width: 1024px) 100vw, 896px"
                className="max-h-[75vh] w-auto object-contain"
              />
              {galleries.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Foto sebelumnya"
                    onClick={() =>
                      setSelectedIndex(
                        (selectedIndex - 1 + galleries.length) % galleries.length
                      )
                    }
                    className="absolute left-3 rounded-full bg-black/60 p-2 text-white transition hover:bg-[#047857]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Foto berikutnya"
                    onClick={() =>
                      setSelectedIndex((selectedIndex + 1) % galleries.length)
                    }
                    className="absolute right-3 rounded-full bg-black/60 p-2 text-white transition hover:bg-[#047857]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

