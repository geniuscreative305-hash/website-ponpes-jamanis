import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, FileText, GraduationCap } from "lucide-react";
import {
  getPublicDocuments,
  getPublicInstitutionBySlug,
  getPublicInstitutions,
  getPublicSiteSettings,
} from "@/lib/data";
import JsonLd from "@/components/public/JsonLd";
import SmartImage from "@/components/public/SmartImage";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const inst = await getPublicInstitutionBySlug(slug);
  if (!inst) return { title: "Lembaga Tidak Ditemukan" };

  return {
    title: inst.name,
    description: inst.shortDesc,
    openGraph: {
      title: inst.name,
      description: inst.shortDesc,
      images: inst.thumbnailUrl ? [inst.thumbnailUrl] : undefined,
    },
  };
}

export default async function InstitutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [inst, allInstitutions, docs, settings] = await Promise.all([
    getPublicInstitutionBySlug(slug),
    getPublicInstitutions(),
    getPublicDocuments(),
    getPublicSiteSettings(),
  ]);

  if (!inst) {
    notFound();
  }

  const psbUrl = inst.externalPsbUrl || settings.psbExternalUrl;
  const relatedDocs = docs.filter((d) => d.category === "PSB" || d.category === "Akademik").slice(0, 4);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: inst.name,
        item: `${siteUrl}/pendidikan/${inst.slugUrl}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/#lembaga"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Daftar Lembaga Pendidikan
          </Link>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B45309] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              {inst.category === "kepesantrenan" ? (
                <>
                  <BookOpen className="h-3.5 w-3.5" />
                  Program Kepesantrenan
                </>
              ) : (
                <>
                  <GraduationCap className="h-3.5 w-3.5" />
                  Pendidikan Formal
                </>
              )}
            </span>
          </div>
          <h1 className="mt-3 font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
            {inst.name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            {inst.shortDesc}
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Konten Profil Jenjang */}
          <article className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-10 lg:col-span-8">
            {inst.thumbnailUrl && (
              <div className="relative mb-8 h-64 w-full overflow-hidden rounded-xl border border-emerald-900/10 bg-[#064E3B] sm:h-80">
                <SmartImage
                  src={inst.thumbnailUrl}
                  alt={inst.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className="object-cover"
                />
              </div>
            )}
            <div
              className="editorial-prose text-base"
              dangerouslySetInnerHTML={{ __html: inst.fullContentHtml }}
            />
          </article>

          {/* Sidebar CTA & Jenjang Lainnya */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-emerald-900/15 bg-[#064E3B] p-6 text-white shadow-sm">
              <h2 className="font-serif text-xl font-bold">
                Pendaftaran Jenjang Ini
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-emerald-100/85">
                Calon santri dan wali santri dapat langsung mendaftar melalui portal PSB resmi pesantren.
              </p>
              {psbUrl && (
                <a
                  href={psbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#B45309]"
                >
                  Daftar via Portal PSB
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
              <Link
                href="/info-psb"
                className="mt-2.5 inline-flex w-full items-center justify-center rounded-xl border border-emerald-400/40 px-4 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-900/60"
              >
                Lihat Panduan &amp; Syarat PSB
              </Link>
            </div>

            {relatedDocs.length > 0 && (
              <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
                <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                  Dokumen Unduhan Terkait
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {relatedDocs.map((doc) => (
                    <li key={doc.id}>
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-start gap-2.5 rounded-lg border border-slate-100 p-2.5 text-xs transition hover:border-[#047857]/30 hover:bg-[#F6F8F7]"
                      >
                        <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
                        <div>
                          <p className="font-semibold text-[#064E3B]">{doc.title}</p>
                          <p className="text-[11px] text-slate-500">
                            PDF • {doc.fileSizeKb} KB
                          </p>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
              <h3 className="font-serif text-lg font-bold text-[#064E3B]">
                Jenjang Lainnya
              </h3>
              <ul className="mt-3 space-y-1.5">
                {allInstitutions.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/pendidikan/${other.slugUrl}`}
                      className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                        other.slugUrl === inst.slugUrl
                          ? "bg-[#047857] font-semibold text-white"
                          : "text-slate-700 hover:bg-[#F6F8F7] hover:text-[#047857]"
                      }`}
                    >
                      {other.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

