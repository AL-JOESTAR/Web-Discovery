import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticlesByCategorySlug,
  getCategoryBySlug,
  getSiteSettings,
} from "@/lib/db";
import { getSiteUrl, hasPublicEnv } from "@/lib/config";
import { ArticleCard } from "@/components/site/article-card";
import { PageHero } from "@/components/site/page-hero";
import { categoryJsonLd, breadcrumbJsonLd, jsonLdItems } from "@/lib/seo";

export async function generateStaticParams() {
  if (!hasPublicEnv) return [{ slug: "__placeholder__" }];
  const { publicClient } = await import("@/lib/supabase/public");
  const { data } = await publicClient().from("categories").select("slug");
  if (!data?.length) return [{ slug: "__placeholder__" }];
  return data.map((item: { slug: string }) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") return { title: "Kategori" };
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Kategori Tidak Ditemukan" };
  const url = `${getSiteUrl()}/kategori/${category.slug}`;
  return {
    title: category.seo_title || category.name,
    description: category.seo_description || category.description || undefined,
    alternates: { canonical: url },
    openGraph: {
      title: category.seo_title || category.name,
      description: category.seo_description || category.description || undefined,
      url,
    },
  };
}

export default async function KategoriDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();

  const [category, articles] = await Promise.all([
    getCategoryBySlug(slug),
    getArticlesByCategorySlug(slug),
  ]);
  if (!category) notFound();

  const settings = await getSiteSettings();
  const siteName = settings?.site?.name ?? "Fashion";

  return (
    <div className="pb-16 sm:pb-24">
      <section className="container-wide relative border-b border-line pb-8 pt-6 sm:pb-10 sm:pt-8">
        <nav aria-label="Breadcrumb">
          <ol className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md text-muted">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-tap items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/kategori"
                className="inline-flex min-h-tap items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Kategori
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="inline-flex min-h-tap items-center text-foreground"
            >
              {category.name}
            </li>
          </ol>
        </nav>

        <PageHero
          align="left"
          size="display"
          eyebrow={`${articles.length} Artikel Terkurasi`}
          title={category.name}
          description={category.description || undefined}
        />
        <Link
          href="/kategori"
          className="mt-5 inline-flex min-h-tap items-center self-start text-label-lg font-semibold text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:absolute lg:bottom-10 lg:right-12 lg:mt-0"
        >
          Semua Kategori
        </Link>
      </section>

      <section className="container-wide py-10 sm:py-14">
        {articles.length === 0 ? (
          <div className="rounded-panel border border-dashed border-line bg-surface-container-low px-6 py-14 text-center">
            <p className="font-serif text-headline-sm text-muted">
              Belum ada artikel di kategori ini.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} compactMeta />
            ))}
          </div>
        )}
      </section>

      {jsonLdItems([
        categoryJsonLd(category, siteName),
        breadcrumbJsonLd([
          { name: "Beranda", path: "/" },
          { name: "Kategori", path: "/kategori" },
          { name: category.name, path: `/kategori/${category.slug}` },
        ]),
      ]).map((ld) => (
        <script
          key={ld.key}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ld.html }}
        />
      ))}
    </div>
  );
}