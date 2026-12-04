import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicPageBySlug } from "@/lib/data";
import { formatIndonesianDate } from "@/lib/format";
import JsonLd from "@/components/public/JsonLd";
import SmartImage from "@/components/public/SmartImage";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fullSlug = slug.join("/").toLowerCase();
  const page = await getPublicPageBySlug(fullSlug);
  if (!page) return { title: "Halaman Tidak Ditemukan" };

  return {
    title: page.metaTitle || page.title,
    description: page.metaDescription || undefined,
    openGraph: {
      title: page.metaTitle || page.title,
      description: page.metaDescription || undefined,
      images: page.heroImageUrl ? [page.heroImageUrl] : undefined,
    },
  };
}

export default async function DynamicCmsPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const fullSlug = slug.join("/").toLowerCase();
  const page = await getPublicPageBySlug(fullSlug);

  if (!page) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      {
        "@type": "ListItem",
        position: 2,
        name: page.title,
        item: `${siteUrl}/${page.slugUrl}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={breadcrumbJsonLd} />

      <div className="relative overflow-hidden bg-[#064E3B] py-14 text-white sm:py-16">
        {page.heroImageUrl && (
          <SmartImage
            src={page.heroImageUrl}
            alt={page.title}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-20"
          />
        )}
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
            Profil &amp; Informasi Resmi
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
            {page.title}
          </h1>
          <p className="mt-2 text-xs text-emerald-100/80">
            Diperbarui pada {formatIndonesianDate(page.updatedAt)}
          </p>
        </div>
      </div>

      <div className="bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <article className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-10">
            <div
              className="editorial-prose text-base"
              dangerouslySetInnerHTML={{ __html: page.contentHtml }}
            />
          </article>
        </div>
      </div>
    </>
  );
}

