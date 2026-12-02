import type { Metadata } from "next";
import { Clock, MapPin } from "lucide-react";
import { getPublicRoutineSchedules, getPublicUpcomingEvents } from "@/lib/data";
import { formatEventBadge } from "@/lib/format";
import { getParigiPrayerTimes } from "@/lib/prayer-times";
import JsonLd from "@/components/public/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Agenda Kegiatan & Jadwal Pengajian Rutin",
  description:
    "Kalender agenda pesantren, jadwal pengajian kitab kuning rutin, dan jadwal sholat harian wilayah Parigi, Pangandaran.",
};

export default async function AgendaPage() {
  const [eventsList, schedulesList, prayerTimes] = await Promise.all([
    getPublicUpcomingEvents(20),
    getPublicRoutineSchedules(),
    getParigiPrayerTimes(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Agenda & Jadwal", item: `${siteUrl}/agenda` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Kalender Pesantren
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Agenda Kegiatan &amp; Jadwal Pengajian
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Jadwal kegiatan besar pesantren, pengajian rutin kitab kuning, serta jadwal waktu sholat wilayah Parigi Pangandaran.
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {/* Jadwal Sholat Wilayah Parigi */}
          <section className="rounded-2xl border border-emerald-900/15 bg-[#064E3B] p-6 text-white shadow-sm sm:p-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  Waktu Sholat Hari Ini
                </span>
                <h2 className="mt-1 font-serif text-2xl font-bold">
                  {prayerTimes.locationLabel}
                </h2>
              </div>
              <p className="text-xs text-emerald-100">{prayerTimes.dateLabel}</p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: "Imsyak", time: prayerTimes.imsyak },
                { label: "Subuh", time: prayerTimes.subuh },
                { label: "Dzuhur", time: prayerTimes.dzuhur },
                { label: "Ashar", time: prayerTimes.ashar },
                { label: "Maghrib", time: prayerTimes.maghrib },
                { label: "Isya", time: prayerTimes.isya },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-emerald-700/80 bg-emerald-950/50 p-3.5 text-center"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    {s.label}
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold">{s.time}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Agenda Mendatang */}
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
              Agenda Kegiatan Mendatang
            </h2>
            {eventsList.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-slate-500">
                Belum ada agenda mendatang yang terjadwal.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {eventsList.map((ev) => {
                  const badge = formatEventBadge(ev.eventDate);
                  return (
                    <div
                      key={ev.id}
                      className="flex items-start gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
                    >
                      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#064E3B] py-2.5 text-center text-white">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                          {badge.monthShort}
                        </span>
                        <span className="font-serif text-2xl font-bold leading-none">
                          {badge.dayNum}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                          {ev.title}
                        </h3>
                        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#047857]" />
                            {badge.timeText}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
                            {ev.location}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-600">{ev.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Jadwal Pengajian Rutin */}
          <section>
            <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
              Jadwal Pengajian Rutin Kitab Kuning
            </h2>
            {schedulesList.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center text-sm text-slate-500">
                Belum ada jadwal pengajian rutin yang ditambahkan.
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {schedulesList.map((sch) => (
                  <div
                    key={sch.id}
                    className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#047857]">
                        {sch.dayOfWeek}
                      </span>
                      <span className="text-xs font-bold text-[#B45309]">
                        {sch.timeRange}
                      </span>
                    </div>
                    <h3 className="mt-3 font-serif text-lg font-bold text-[#064E3B]">
                      {sch.title}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      Kitab / Kajian: {sch.kitabOrTopic}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Pengampu: {sch.ustadzName} • Lokasi: {sch.location}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}

