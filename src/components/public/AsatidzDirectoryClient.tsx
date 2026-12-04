"use client";

import React, { useState } from "react";
import { BookOpen, Calendar, MapPin, Search, UserCheck, X } from "lucide-react";
import { formatIndonesianDate } from "@/lib/format";
import SmartImage from "./SmartImage";

export interface AsatidzItem {
  id: number;
  fullName: string;
  slugUrl: string;
  roleTitle: string;
  groupType: string;
  birthPlace: string;
  birthDate: string;
  subjectsTaught: string[];
  biographyHtml: string;
  photoUrl: string | null;
}

interface AsatidzDirectoryClientProps {
  items: AsatidzItem[];
}

export default function AsatidzDirectoryClient({ items }: AsatidzDirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<AsatidzItem | null>(null);

  const normalized = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!normalized) return true;
    const subjects = (item.subjectsTaught || []).join(" ").toLowerCase();
    return (
      item.fullName.toLowerCase().includes(normalized) ||
      item.roleTitle.toLowerCase().includes(normalized) ||
      subjects.includes(normalized)
    );
  });

  const pengasuhList = filtered.filter((i) => i.groupType === "pengasuh");
  const asatidzList = filtered.filter((i) => i.groupType !== "pengasuh");

  return (
    <div>
      {/* Kotak Pencarian */}
      <div className="mx-auto mb-10 max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama pengasuh, asatidz, jabatan, atau kitab yang diampu..."
            className="w-full rounded-xl border border-emerald-900/15 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 shadow-xs transition focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
          />
        </div>
      </div>

      {/* Bagian 1: Dewan Pengasuh (Kartu Besar) */}
      {pengasuhList.length > 0 && (
        <section className="mb-14">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-6 w-1.5 rounded-full bg-[#B45309]" />
            <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
              Dewan Pengasuh Pesantren
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {pengasuhList.map((person) => (
              <div
                key={person.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/15 bg-white shadow-sm transition hover:border-[#047857]/40 hover:shadow-md sm:flex-row"
              >
                <div className="relative h-64 w-full shrink-0 bg-[#064E3B] sm:h-auto sm:w-52">
                  <SmartImage
                    src={person.photoUrl}
                    fallbackSrc="/images/seed/pengasuh.svg"
                    alt={person.fullName}
                    fill
                    sizes="(max-width: 640px) 100vw, 208px"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    <UserCheck className="h-3 w-3" />
                    Dewan Pengasuh
                  </span>
                  <h3 className="mt-2.5 font-serif text-xl font-bold text-[#064E3B]">
                    {person.fullName}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#047857]">
                    {person.roleTitle}
                  </p>

                  {(person.birthPlace || person.birthDate) && (
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-600">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {person.birthPlace ? `${person.birthPlace}, ` : ""}
                        {person.birthDate ? formatIndonesianDate(person.birthDate) : ""}
                      </span>
                    </p>
                  )}

                  {person.subjectsTaught && person.subjectsTaught.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {person.subjectsTaught.map((sub, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-emerald-900/10 bg-[#F6F8F7] px-2.5 py-1 text-xs font-medium text-[#064E3B]"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelected(person)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#047857] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#064E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Lihat Biografi Keilmuan
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bagian 2: Jajaran Dewan Asatidz & Ustadzah */}
      <section>
        <div className="mb-6 flex items-center gap-3">
          <span className="h-6 w-1.5 rounded-full bg-[#047857]" />
          <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
            Dewan Asatidz &amp; Ustadzah
          </h2>
        </div>

        {asatidzList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-slate-500">
            Tidak ditemukan data asatidz yang sesuai dengan pencarian Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {asatidzList.map((person) => (
              <div
                key={person.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-[#047857]/35 hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden bg-[#064E3B]">
                  <SmartImage
                    src={person.photoUrl}
                    fallbackSrc="/images/seed/ustadz-1.svg"
                    alt={person.fullName}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                    {person.fullName}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#047857]">
                    {person.roleTitle}
                  </p>

                  {(person.birthPlace || person.birthDate) && (
                    <p className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {person.birthPlace ? `${person.birthPlace}, ` : ""}
                        {person.birthDate ? formatIndonesianDate(person.birthDate) : ""}
                      </span>
                    </p>
                  )}

                  {person.subjectsTaught && person.subjectsTaught.length > 0 && (
                    <div className="mt-3 flex flex-1 flex-wrap content-start gap-1.5">
                      {person.subjectsTaught.map((sub, i) => (
                        <span
                          key={i}
                          className="rounded-md bg-[#F6F8F7] px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelected(person)}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-900/15 bg-[#F6F8F7] px-3.5 py-2 text-xs font-semibold text-[#064E3B] transition hover:bg-[#047857] hover:text-white"
                  >
                    Detail Biografi
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal Detail Biografi Asatidz */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 bg-[#064E3B] px-6 py-5 text-white">
              <div className="flex items-center gap-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-amber-300/40 bg-emerald-950/40">
                  <SmartImage
                    src={selected.photoUrl}
                    fallbackSrc="/images/seed/pengasuh.svg"
                    alt={selected.fullName}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    {selected.groupType === "pengasuh" ? "Dewan Pengasuh" : "Dewan Asatidz"}
                  </span>
                  <h3 className="font-serif text-xl font-bold">{selected.fullName}</h3>
                  <p className="text-xs text-emerald-100">{selected.roleTitle}</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-emerald-100 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {(selected.birthPlace || selected.birthDate) && (
                <div className="mb-4 rounded-xl bg-[#F6F8F7] px-4 py-3 text-xs text-slate-700">
                  <strong>Tempat, Tanggal Lahir:</strong>{" "}
                  {selected.birthPlace ? `${selected.birthPlace}, ` : ""}
                  {selected.birthDate ? formatIndonesianDate(selected.birthDate) : "-"}
                </div>
              )}

              {selected.subjectsTaught && selected.subjectsTaught.length > 0 && (
                <div className="mb-5">
                  <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Kitab / Mata Pelajaran yang Diampu
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.subjectsTaught.map((sub, idx) => (
                      <span
                        key={idx}
                        className="rounded-full border border-amber-600/20 bg-amber-50 px-3 py-1 text-xs font-semibold text-[#B45309]"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Biografi &amp; Riwayat Keilmuan
                </p>
                {selected.biographyHtml ? (
                  <div
                    className="editorial-prose text-sm"
                    dangerouslySetInnerHTML={{ __html: selected.biographyHtml }}
                  />
                ) : (
                  <p className="text-sm text-slate-500">
                    Informasi biografi keilmuan belum dilengkapi.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

