"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import SmartImage from "./SmartImage";

export interface InstitutionItem {
  id: number;
  name: string;
  slugUrl: string;
  category: string;
  shortDesc: string;
  thumbnailUrl: string | null;
}

interface InstitutionsFilterGridProps {
  institutions: InstitutionItem[];
}

export default function InstitutionsFilterGrid({
  institutions,
}: InstitutionsFilterGridProps) {
  const [activeTab, setActiveTab] = useState<"semua" | "formal" | "kepesantrenan">("semua");

  const filtered = institutions.filter((item) => {
    if (activeTab === "semua") return true;
    return item.category === activeTab;
  });

  const tabs = [
    { key: "semua" as const, label: "Semua Program" },
    { key: "formal" as const, label: "Pendidikan Formal" },
    { key: "kepesantrenan" as const, label: "Kajian Kepesantrenan" },
  ];

  return (
    <div>
      {/* Filter Tabs */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-[#047857] text-white shadow-sm"
                  : "border border-emerald-900/15 bg-white text-slate-700 hover:border-[#047857]/40 hover:text-[#047857]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-slate-500">
          Belum ada lembaga pendidikan pada kategori ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <Link
              key={item.id}
              href={`/pendidikan/${item.slugUrl}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#047857]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
            >
              <div className="relative h-44 w-full overflow-hidden bg-[#064E3B]">
                <SmartImage
                  src={item.thumbnailUrl}
                  fallbackSrc="/images/seed/lembaga-mts.svg"
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#064E3B] shadow-xs">
                  {item.category === "kepesantrenan" ? (
                    <>
                      <BookOpen className="h-3 w-3 text-[#B45309]" />
                      Kepesantrenan
                    </>
                  ) : (
                    <>
                      <GraduationCap className="h-3 w-3 text-[#047857]" />
                      Formal
                    </>
                  )}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-serif text-lg font-bold leading-snug text-[#064E3B] transition group-hover:text-[#047857]">
                  {item.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {item.shortDesc}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Lihat Profil Jenjang
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

