"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Compass } from "lucide-react";
import type { HeroSlideItem } from "@/db/schema";

interface HeroSliderProps {
  slides: HeroSlideItem[];
  siteName: string;
  tagline: string;
  fallbackSubtitle: string;
}

export default function HeroSlider({
  slides,
  siteName,
  tagline,
  fallbackSubtitle,
}: HeroSliderProps) {
  const safeSlides =
    slides && slides.length > 0
      ? slides.slice(0, 5)
      : [
          {
            imageUrl: "/images/seed/hero-ponpes.svg",
            title: "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak",
            subtitle: fallbackSubtitle,
          },
        ];

  const [current, setCurrent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const dragStartX = useRef<number | null>(null);

  const total = safeSlides.length;

  const goNext = useCallback(() => {
    setCurrent((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Berpindah otomatis setiap 5 detik saat tidak di-hover
  useEffect(() => {
    if (isHovered || total <= 1) return;
    const timer = setInterval(goNext, 5000);
    return () => clearInterval(timer);
  }, [isHovered, total, goNext]);

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null || total <= 1) return;
    const diff = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(diff) < 40) return;
    if (diff < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  const activeSlide = safeSlides[current] || safeSlides[0];

  return (
    <section
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="group relative select-none overflow-hidden bg-[#064E3B] text-white"
      aria-label="Sorotan Utama Pesantren"
    >
      {/* Track Gambar Carousel yang Dapat Digeser */}
      <div
        className="absolute inset-0 flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {safeSlides.map((slide, idx) => (
          <div key={idx} className="relative h-full w-full shrink-0">
            <img
              src={slide.imageUrl || "/images/seed/hero-ponpes.svg"}
              alt={slide.title || siteName}
              draggable={false}
              className="h-full w-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#042f24]/95 via-[#064E3B]/80 to-[#064E3B]/35" />
          </div>
        ))}
      </div>

      {/* Konten Tipografi Hero */}
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-emerald-950/60 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.18em] text-amber-300">
            <Compass className="h-3.5 w-3.5" />
            {tagline}
          </span>

          <h1 className="mt-5 font-serif text-3xl font-bold leading-tight tracking-tight text-white transition-opacity duration-500 sm:text-5xl lg:text-[52px]">
            {activeSlide.title ||
              "Menjaga Tradisi Kitab Salaf, Membangun Generasi Berilmu & Berakhlak"}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg">
            {activeSlide.subtitle || fallbackSubtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href="/info-psb"
              className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#B45309] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#064E3B]"
            >
              Info Pendaftaran Santri Baru
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#lembaga"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Jelajahi Jenjang Pendidikan
            </a>
          </div>
        </div>
      </div>

      {/* Kontrol Navigasi Panah & Indikator Slide */}
      {total > 1 && (
        <>
          <button
            type="button"
            aria-label="Slide sebelumnya"
            onClick={goPrev}
            className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/30 p-2.5 text-white backdrop-blur-xs transition hover:bg-[#047857] group-hover:inline-flex sm:left-5"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Slide berikutnya"
            onClick={goNext}
            className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full border border-white/25 bg-black/30 p-2.5 text-white backdrop-blur-xs transition hover:bg-[#047857] group-hover:inline-flex sm:right-5"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 backdrop-blur-xs">
            {safeSlides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Pilih slide ${idx + 1}`}
                onClick={() => setCurrent(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === current
                    ? "w-7 bg-[#D97706]"
                    : "w-2 bg-white/50 hover:bg-white/85"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

