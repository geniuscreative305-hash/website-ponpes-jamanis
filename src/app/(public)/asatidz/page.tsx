import type { Metadata } from "next";
import { getPublicAsatidz } from "@/lib/data";
import AsatidzDirectoryClient from "@/components/public/AsatidzDirectoryClient";
import JsonLd from "@/components/public/JsonLd";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Dewan Pengasuh & Asatidz",
  description:
    "Profil Dewan Pengasuh, Asatidz, dan Ustadzah Pondok Pesantren Riyadlushorfi Wal Mantiq Babakan Jamanis Parigi beserta kitab yang diampu.",
};

export default async function AsatidzPage() {
  const items = await getPublicAsatidz();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Dewan Pengasuh & Asatidz", item: `${siteUrl}/asatidz` },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#064E3B] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Struktur Keilmuan &amp; Pengajaran
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            Dewan Pengasuh &amp; Asatidz
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/90 sm:text-base">
            Mengenal jajaran Kiai, Nyai, Asatidz, dan Ustadzah aktif yang membimbing santri dalam kajian kitab salaf dan pendidikan formal.
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AsatidzDirectoryClient items={items} />
        </div>
      </div>
    </>
  );
}

