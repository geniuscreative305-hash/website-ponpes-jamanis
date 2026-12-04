import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getPublicPostsPaginated } from "@/lib/data";
import { formatIndonesianDate } from "@/lib/format";
import JsonLd from "@/components/public/JsonLd";
import SmartImage from "@/components/public/SmartImage";

export const metadata: Metadata = {
  title: "Berita & Artikel Kepesantrenan",
  description:
    "Kabar kegiatan, prestasi santri, kajian keilmuan Shorof & Mantiq, serta pengumuman resmi Pondok Pesantren Riyadlushorfi Wal Mantiq.",
};

export default async function BeritaListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; kategori?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const currentPage = Math.max(1, Number(sp.page || "1") || 1);
  const category = sp.kategori || "Semua";
  const query = sp.q || "";
  const pageSize = 6;

  const { items, total, categories } = await getPublicPostsPaginated({
    page: currentPage,
    pageSize,
    category,
    query,
  });

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const allCats = ["Semua", ...Array.from(new Set(categories))];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Berita & Artikel", item: `${siteUrl}/berita` },
    ],
  };

  const buildPageHref = (p: number) => {
    const params = new URLSearchParams();
    params.set("page", String(p));
    if (category && category !== "Semua") params.set("kategori", category);
    if (query) params.set("q", query);
    return `/berita?${params.toString()}`;
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Warta &amp; Kajian
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Berita &amp; Artikel Kepesantrenan
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Informasi terkini seputar kegiatan santri, pengajian, prestasi, dan pengumuman resmi pesantren.
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Pencarian & Filter Kategori */}
          <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {allCats.map((cat) => {
                const active = cat === category;
                const params = new URLSearchParams();
                if (cat !== "Semua") params.set("kategori", cat);
                if (query) params.set("q", query);
                const href = params.toString() ? `/berita?${params.toString()}` : "/berita";

                return (
                  <Link
                    key={cat}
                    href={href}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#047857] text-white"
                        : "bg-[#F6F8F7] text-slate-700 hover:bg-emerald-50 hover:text-[#047857]"
                    }`}
                  >
                    {cat}
                  </Link>
                );
              })}
            </div>

            <form action="/berita" method="GET" className="flex w-full gap-2 lg:w-80">
              {category !== "Semua" && (
                <input type="hidden" name="kategori" value={category} />
              )}
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="q"
                  defaultValue={query}
                  placeholder="Cari judul berita..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#064E3B]"
              >
                Cari
              </button>
            </form>
          </div>

          {/* Kisi Artikel */}
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-12 text-center text-sm text-slate-500">
              Belum ditemukan berita yang cocok dengan filter Anda.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((post) => (
                <Link
                  key={post.id}
                  href={`/berita/${post.slugUrl}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-xs transition hover:-translate-y-1 hover:border-[#047857]/35 hover:shadow-md"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-[#064E3B]">
                    <SmartImage
                      src={post.thumbnailUrl}
                      fallbackSrc="/images/seed/berita-psb.svg"
                      alt={post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-[#B45309]">
                        {post.category}
                      </span>
                      <span className="text-slate-500">
                        {formatIndonesianDate(post.publishedAt || post.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-2.5 font-serif text-lg font-bold leading-snug text-[#064E3B] transition group-hover:text-[#047857]">
                      {post.title}
                    </h2>
                    <p className="mt-2 flex-1 line-clamp-3 text-sm text-slate-600">
                      {post.excerpt}
                    </p>
                    <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#047857]">
                      Baca Selengkapnya
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* Paginasi Server-Side */}
          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              {currentPage > 1 && (
                <Link
                  href={buildPageHref(currentPage - 1)}
                  className="rounded-lg border border-emerald-900/15 bg-white px-4 py-2 text-xs font-semibold text-[#064E3B] hover:bg-emerald-50"
                >
                  Sebelumnya
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildPageHref(p)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                    p === currentPage
                      ? "bg-[#047857] text-white"
                      : "border border-emerald-900/15 bg-white text-slate-700 hover:bg-emerald-50"
                  }`}
                >
                  {p}
                </Link>
              ))}
              {currentPage < totalPages && (
                <Link
                  href={buildPageHref(currentPage + 1)}
                  className="rounded-lg border border-emerald-900/15 bg-white px-4 py-2 text-xs font-semibold text-[#064E3B] hover:bg-emerald-50"
                >
                  Berikutnya
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

