import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Clock,
  GraduationCap,
  HeartHandshake,
  MapPin,
  ScrollText,
  Sparkles,
} from "lucide-react";
import SmartImage from "@/components/public/SmartImage";
import {
  getPublicGalleries,
  getPublicHeroSlides,
  getPublicInstitutions,
  getPublicLatestPosts,
  getPublicRoutineSchedules,
  getPublicSiteSettings,
  getPublicUpcomingEvents,
} from "@/lib/data";
import { formatEventBadge, formatIndonesianDate } from "@/lib/format";
import { getParigiPrayerTimes } from "@/lib/prayer-times";
import HeroSlider from "@/components/public/HeroSlider";
import InstitutionsFilterGrid from "@/components/public/InstitutionsFilterGrid";
import GalleryLightboxSection from "@/components/public/GalleryLightboxSection";
import PrayerTimesWidget from "@/components/public/PrayerTimesWidget";
import StatsCountBand from "@/components/public/StatsCountBand";
import JsonLd from "@/components/public/JsonLd";

export const revalidate = 3600;

const PILLARS = [
  {
    title: "Kajian Shorof & Mantiq",
    desc: "Penguatan ilmu alat bahasa Arab dan logika berpikir jernih sebagai ciri khas keilmuan pesantren.",
    icon: ScrollText,
    circleClass: "bg-[#F59E0B] text-white ring-4 ring-amber-100",
  },
  {
    title: "Pendidikan Formal Terpadu",
    desc: "Jenjang berkesinambungan mulai RA, MI, MTs/SMP, MA, hingga Perguruan Tinggi terakreditasi.",
    icon: GraduationCap,
    circleClass: "bg-[#064E3B] text-white ring-4 ring-emerald-100",
  },
  {
    title: "Sanad Kitab Salaf",
    desc: "Metode sorogan, bandongan, dan bahtsul masail yang menjaga tradisi keilmuan ulama nusantara.",
    icon: BookOpenCheck,
    circleClass: "bg-[#047857] text-white ring-4 ring-emerald-100",
  },
  {
    title: "Tahfidz & Adab Qurani",
    desc: "Pembinaan hafalan Al-Qur'an bersanad disertai pengamalan akhlakul karimah dalam keseharian.",
    icon: Sparkles,
    circleClass: "bg-[#B45309] text-white ring-4 ring-amber-100",
  },
  {
    title: "Kemandirian & Khidmat",
    desc: "Membentuk pribadi santri yang berjiwa kepemimpinan, mandiri, serta siap mengabdi di masyarakat.",
    icon: HeartHandshake,
    circleClass: "bg-[#065F46] text-amber-200 ring-4 ring-emerald-100",
  },
];

export default async function HomePage() {
  const [
    settings,
    heroSlidesRows,
    institutionsList,
    latestPosts,
    upcomingEvents,
    routineSchedules,
    galleriesList,
    prayerTimes,
  ] = await Promise.all([
    getPublicSiteSettings(),
    getPublicHeroSlides(),
    getPublicInstitutions(),
    getPublicLatestPosts(3),
    getPublicUpcomingEvents(4),
    getPublicRoutineSchedules(),
    getPublicGalleries(6),
    getParigiPrayerTimes(),
  ]);

  const activeHeroSlides =
    heroSlidesRows.length > 0
      ? heroSlidesRows.map((s) => ({
          imageUrl: s.imageUrl,
          badgeText: s.badgeText,
          title: s.title,
          subtitle: s.subtitle,
          cta1Text: s.cta1Text,
          cta1Url: s.cta1Url,
          cta2Text: s.cta2Text,
          cta2Url: s.cta2Url,
        }))
      : settings.heroSlidesJson;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: settings.siteName,
    alternateName: settings.tagline,
    url: siteUrl,
    description: settings.metaDescription,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressLocality: "Parigi",
      addressRegion: "Jawa Barat",
      addressCountry: "ID",
    },
    email: settings.email,
  };

  return (
    <>
      <JsonLd data={orgJsonLd} />

      {/* 1. HERO BANNER DINAMIS (3 SLIDE CAROUSEL) */}
      <HeroSlider
        slides={activeHeroSlides}
        siteName={settings.siteName}
        tagline={settings.tagline}
        fallbackSubtitle={settings.metaDescription}
      />

      {/* 2. 5 PILAR KEUNGGULAN PESANTREN */}
      <section className="border-b border-slate-100 bg-white py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">
              Pilar Pendidikan &amp; Keilmuan
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#064E3B] sm:text-4xl">
              Lima Pilar Utama Pesantren
            </h2>
            <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-[#D97706]" />
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Landasan pembinaan santri dalam memadukan kedalaman tradisi kitab kuning dan kompetensi pendidikan formal.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="group flex flex-col items-center text-center transition"
                >
                  <div
                    className={`flex h-20 w-20 items-center justify-center rounded-full shadow-md transition duration-200 group-hover:-translate-y-1 group-hover:shadow-lg ${pillar.circleClass}`}
                  >
                    <Icon className="h-9 w-9 stroke-[1.9]" />
                  </div>
                  <h3 className="mt-5 font-serif text-base font-bold text-[#064E3B]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SAMBUTAN DEWAN PENGASUH (2 KOLOM) */}
      <section className="bg-[#F6F8F7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm overflow-hidden rounded-2xl border-4 border-[#064E3B]/10 bg-[#064E3B] shadow-md">
                <div className="relative aspect-square w-full bg-[#064E3B]">
                  <SmartImage
                    src={settings.sambutanPhotoUrl}
                    fallbackSrc="/images/seed/pengasuh.svg"
                    alt={settings.sambutanName}
                    fill
                    sizes="(max-width: 1024px) 100vw, 384px"
                    className="object-cover"
                  />
                </div>
                <div className="border-t-2 border-[#D97706] bg-[#064E3B] px-5 py-3.5 text-white">
                  <p className="font-serif text-base font-bold">{settings.sambutanName}</p>
                  <p className="text-xs text-amber-300">{settings.sambutanRole}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-amber-600/25 bg-amber-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#B45309]">
                Taujih &amp; Mukadimah
              </span>
              <h2 className="mt-3 font-serif text-2xl font-bold text-[#064E3B] sm:text-3xl">
                {settings.sambutanTitle}
              </h2>
              <div className="mt-2 h-1 w-16 rounded-full bg-[#D97706]" />
              <blockquote className="mt-6 border-l-4 border-[#047857] pl-5 font-serif text-lg italic leading-relaxed text-slate-700 sm:text-xl">
                &ldquo;{settings.sambutanQuote}&rdquo;
              </blockquote>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/asatidz"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#064E3B]"
                >
                  Profil Dewan Pengasuh &amp; Asatidz
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/profil/sejarah"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-900/15 px-5 py-2.5 text-sm font-semibold text-[#064E3B] transition hover:bg-[#F6F8F7]"
                >
                  Sejarah Pesantren
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. KISI LEMBAGA PENDIDIKAN & PROGRAM UNGGULAN */}
      <section id="lembaga" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">
              Unit Pendidikan &amp; Takhassus
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#064E3B] sm:text-4xl">
              Lembaga Pendidikan &amp; Kajian
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Kurikulum terintegrasi dari jenjang usia dini hingga perguruan tinggi serta program khas penguasaan kitab kuning.
            </p>
          </div>

          <InstitutionsFilterGrid institutions={institutionsList} />
        </div>
      </section>

      {/* 5. PITA STATISTIK PESANTREN (ANIMASI COUNT-UP) */}
      <StatsCountBand stats={settings.statsJson} />

      {/* 6. BERITA TERBARU & AGENDA MENDATANG (2 KOLOM) */}
      <section className="bg-[#F6F8F7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Kolom Kiri: Berita Terbaru */}
            <div className="lg:col-span-7">
              <div className="mb-6 flex items-end justify-between border-b border-emerald-900/10 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                    Warta Pondok
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#064E3B] sm:text-3xl">
                    Berita Terbaru
                  </h2>
                </div>
                <Link
                  href="/berita"
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#047857] hover:underline"
                >
                  Semua Berita
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {latestPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-8 text-center text-sm text-slate-500">
                  Belum ada berita yang diterbitkan.
                </div>
              ) : (
                <div className="space-y-4">
                  {latestPosts.map((post) => (
                    <Link
                      key={post.id}
                      href={`/berita/${post.slugUrl}`}
                      className="group flex flex-col gap-4 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-xs transition hover:border-[#047857]/35 hover:shadow-md sm:flex-row"
                    >
                      <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl bg-[#064E3B] sm:h-32 sm:w-44">
                        <SmartImage
                          src={post.thumbnailUrl}
                          fallbackSrc="/images/seed/berita-psb.svg"
                          alt={post.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 176px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-center">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-[#B45309]">
                            {post.category}
                          </span>
                          <span className="text-slate-500">
                            {formatIndonesianDate(post.publishedAt || post.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-2 font-serif text-lg font-bold leading-snug text-[#064E3B] transition group-hover:text-[#047857]">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {post.excerpt}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Kolom Kanan: Agenda Mendatang */}
            <div className="lg:col-span-5">
              <div className="mb-6 flex items-end justify-between border-b border-emerald-900/10 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                    Kalender Kegiatan
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#064E3B] sm:text-3xl">
                    Agenda Mendatang
                  </h2>
                </div>
                <Link
                  href="/agenda"
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#047857] hover:underline"
                >
                  Lihat Semua
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-8 text-center text-sm text-slate-500">
                  Belum ada agenda kegiatan mendatang.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {upcomingEvents.map((ev) => {
                    const badge = formatEventBadge(ev.eventDate);
                    return (
                      <div
                        key={ev.id}
                        className="flex items-start gap-4 rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-xs transition hover:border-[#047857]/30"
                      >
                        <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-xl border border-emerald-900/15 bg-[#064E3B] py-2 text-center text-white">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                            {badge.monthShort}
                          </span>
                          <span className="font-serif text-2xl font-bold leading-none">
                            {badge.dayNum}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-serif text-base font-bold leading-snug text-[#064E3B]">
                            {ev.title}
                          </h3>
                          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-[#047857]" />
                              {badge.timeText}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
                              {ev.location}
                            </span>
                          </div>
                          <p className="mt-1.5 line-clamp-2 text-xs text-slate-500">
                            {ev.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. WIDGET JADWAL SHOLAT REAL-TIME PANGANDARAN 46393 & PENGAJIAN RUTIN */}
      <section className="border-y border-emerald-900/10 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Jadwal Sholat Real-Time Kab. Pangandaran 46393 */}
            <div className="lg:col-span-5">
              <PrayerTimesWidget initialData={prayerTimes} variant="compact" />
            </div>

            {/* Jadwal Pengajian Rutin Pesantren */}
            <div className="rounded-2xl border border-emerald-900/15 bg-[#F6F8F7] p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
                    Majelis Ilmu Harian &amp; Mingguan
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                    Jadwal Pengajian Rutin
                  </h2>
                </div>
                <Link
                  href="/agenda"
                  className="text-xs font-bold uppercase tracking-wider text-[#047857] hover:underline"
                >
                  Detail Jadwal
                </Link>
              </div>

              {routineSchedules.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Jadwal pengajian rutin akan segera diperbarui oleh admin.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {routineSchedules.slice(0, 4).map((sch) => (
                    <div
                      key={sch.id}
                      className="rounded-xl border border-emerald-900/10 bg-white p-4 shadow-2xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-[#047857]">
                          {sch.dayOfWeek}
                        </span>
                        <span className="text-xs font-semibold text-[#B45309]">
                          {sch.timeRange}
                        </span>
                      </div>
                      <h3 className="mt-2 font-serif text-base font-bold text-[#064E3B]">
                        {sch.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-700">
                        Kitab: {sch.kitabOrTopic}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {sch.ustadzName} • {sch.location}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. GALERI KEGIATAN & VIDEO PROFIL PESANTREN */}
      <section className="bg-[#F6F8F7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#B45309]">
              Galeri &amp; Multimedia
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#064E3B]">
              Potret Kehidupan Santri di Babakan Jamanis
            </h2>
          </div>

          <GalleryLightboxSection
            galleries={galleriesList}
            videoProfilUrl={settings.videoProfilUrl}
          />
        </div>
      </section>

      {/* 9. CTA PENDAFTARAN SANTRI BARU */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-emerald-900/15 bg-linear-to-r from-[#064E3B] to-[#047857] p-8 text-white shadow-md sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Penerimaan Santri Baru
              </span>
              <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                Siap Bergabung Bersama Keluarga Besar Riyadlushorfi Wal Mantiq?
              </h2>
              <p className="mt-2 text-sm text-emerald-100/90">
                Pelajari panduan pendaftaran, persyaratan berkas, dan unduh brosur resmi pesantren.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/info-psb"
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#064E3B] transition hover:bg-emerald-50"
              >
                Baca Info PSB
              </Link>
              {settings.psbExternalUrl && (
                <a
                  href={settings.psbExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#B45309]"
                >
                  Daftar Sekarang
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

