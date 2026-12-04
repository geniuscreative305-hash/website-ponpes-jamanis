import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { getPublicLatestPosts, getPublicPostBySlug, getPublicSiteSettings } from "@/lib/data";
import { formatIndonesianDate } from "@/lib/format";
import ArticleReaderClient from "@/components/public/ArticleReaderClient";
import JsonLd from "@/components/public/JsonLd";
import SmartImage from "@/components/public/SmartImage";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicPostBySlug(slug);
  if (!post) return { title: "Berita Tidak Ditemukan" };

  return {
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    openGraph: {
      type: "article",
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      images: post.thumbnailUrl ? [post.thumbnailUrl] : undefined,
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, relatedPosts, settings] = await Promise.all([
    getPublicPostBySlug(slug),
    getPublicLatestPosts(4),
    getPublicSiteSettings(),
  ]);

  if (!post) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://riyadlushorfi.ponpes.id";
  const otherPosts = relatedPosts.filter((p) => p.slugUrl !== post.slugUrl).slice(0, 3);

  const newsJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: (post.publishedAt || post.createdAt).toISOString(),
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
    },
    image: post.thumbnailUrl ? [`${siteUrl}${post.thumbnailUrl}`] : undefined,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${siteUrl}/` },
      { "@type": "ListItem", position: 2, name: "Berita", item: `${siteUrl}/berita` },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${siteUrl}/berita/${post.slugUrl}`,
      },
    ],
  };

  return (
    <>
      <JsonLd data={newsJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <div className="bg-[#F6F8F7] py-10 sm:py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <article className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs sm:p-10 lg:col-span-8">
            <Link
              href="/berita"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#047857] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Daftar Berita
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-bold text-[#B45309]">
                <Tag className="h-3 w-3" />
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                {formatIndonesianDate(post.publishedAt || post.createdAt)}
              </span>
            </div>

            <h1 className="mt-4 font-serif text-2xl font-bold leading-tight text-[#064E3B] sm:text-4xl">
              {post.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600">{post.excerpt}</p>

            {post.thumbnailUrl && (
              <div className="relative my-7 aspect-16/9 max-h-96 w-full overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#064E3B]">
                <SmartImage
                  src={post.thumbnailUrl}
                  alt={post.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 768px"
                  className="object-cover"
                />
              </div>
            )}

            <ArticleReaderClient title={post.title} contentHtml={post.contentHtml} />
          </article>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-2xl border border-emerald-900/10 bg-white p-6 shadow-xs">
              <h2 className="font-serif text-xl font-bold text-[#064E3B]">
                Berita Terbaru Lainnya
              </h2>
              <div className="mt-4 space-y-4">
                {otherPosts.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada berita lainnya.</p>
                ) : (
                  otherPosts.map((other) => (
                    <Link
                      key={other.id}
                      href={`/berita/${other.slugUrl}`}
                      className="group block border-b border-slate-100 pb-3.5 last:border-0 last:pb-0"
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                        {other.category}
                      </span>
                      <h3 className="mt-1 font-serif text-sm font-bold leading-snug text-[#064E3B] group-hover:text-[#047857]">
                        {other.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatIndonesianDate(other.publishedAt || other.createdAt)}
                      </p>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

