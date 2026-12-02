import type { Metadata } from "next";
import { Download, ExternalLink, FileText } from "lucide-react";
import { getPublicDocuments } from "@/lib/data";
import { formatIndonesianDate } from "@/lib/format";
import JsonLd from "@/components/public/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Pusat Dokumen & Unduhan Resmi",
  description:
    "Unduh brosur pendaftaran PSB, kalender akademik tahunan, jadwal pengajian kitab, dan buku panduan wali santri Pondok Pesantren Riyadlushorfi Wal Mantiq.",
};

export default async function UnduhanPage() {
  const docs = await getPublicDocuments();
  const categories = ["PSB", "Akademik", "Umum"];
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Pusat Unduhan", item: `${siteUrl}/unduhan` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Arsip &amp; Dokumen Publik
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Pusat Dokumen &amp; Unduhan PDF
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-emerald-100/90 sm:text-base">
            Seluruh dokumen resmi pesantren dalam format PDF dapat dipratinjau maupun diunduh secara langsung.
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {docs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-12 text-center text-sm text-slate-500">
              Belum ada dokumen PDF yang dipublikasikan.
            </div>
          ) : (
            categories.map((cat) => {
              const items = docs.filter((d) => d.category === cat);
              if (items.length === 0) return null;

              return (
                <section key={cat}>
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="h-5 w-1.5 rounded-full bg-[#B45309]" />
                    <h2 className="font-serif text-2xl font-bold text-[#064E3B]">
                      Kategori {cat}
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex flex-col justify-between rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs transition hover:border-[#047857]/35 hover:shadow-md"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <div className="rounded-xl bg-amber-50 p-2.5 text-[#B45309]">
                              <FileText className="h-6 w-6" />
                            </div>
                            <span className="rounded-full bg-[#F6F8F7] px-2.5 py-1 text-[11px] font-bold text-[#064E3B]">
                              PDF • {doc.fileSizeKb} KB
                            </span>
                          </div>

                          <h3 className="mt-4 font-serif text-lg font-bold text-[#064E3B]">
                            {doc.title}
                          </h3>
                          {doc.description && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">
                              {doc.description}
                            </p>
                          )}
                          <p className="mt-3 text-xs text-slate-400">
                            Diunggah: {formatIndonesianDate(doc.createdAt)}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4">
                          <a
                            href={doc.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-900/15 bg-[#F6F8F7] px-3 py-2 text-xs font-semibold text-[#064E3B] transition hover:bg-emerald-50"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Pratinjau
                          </a>
                          <a
                            href={doc.fileUrl}
                            download
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#064E3B]"
                          >
                            <Download className="h-3.5 w-3.5" />
                            Unduh PDF
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}

