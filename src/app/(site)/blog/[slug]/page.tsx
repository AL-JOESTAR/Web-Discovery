import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAffiliateProducts,
  getArticleBySlug,
  getRelatedArticles,
  getSiteSettings,
} from "@/lib/db";
import { getSiteUrl, hasPublicEnv } from "@/lib/config";
import { formatDate } from "@/lib/utils";
import { articleJsonLd, breadcrumbJsonLd, jsonLdItems } from "@/lib/seo";
import { pickRelatedProducts } from "@/lib/product-related";
import { ArticleLayout } from "@/components/site/article-layouts";
import { ArticleCard } from "@/components/site/article-card";
import { ArticleProducts } from "@/components/site/article-products";
import { SectionHeading } from "@/components/site/section-heading";

export async function generateStaticParams() {
  if (!hasPublicEnv) return [{ slug: "__placeholder__" }];
  const { publicClient } = await import("@/lib/supabase/public");
  const { data } = await publicClient()
    .from("articles")
    .select("slug")
    .eq("status", "published");
  if (!data?.length) return [{ slug: "__placeholder__" }];
  return data.map((item: { slug: string }) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  const settings = await getSiteSettings();
  const site = settings?.site;
  const url = `${getSiteUrl()}/blog/${article.slug}`;
  const title = article.seo_title || article.title;
  const description =
    article.seo_description || article.excerpt || site?.description || "";
  const images = [
    article.cover_image,
    ...(article.section_images ?? []).map((s) => s.url),
  ].filter((v): v is string => !!v);
  return {
    title,
    description,
    keywords: article.seo_keywords || undefined,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: site?.name || "Fashion Blog",
      publishedTime: article.published_at || article.created_at,
      modifiedTime: article.updated_at,
      images: images.length > 0 ? images.map((i) => ({ url: i })) : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: images.length > 0 ? [images[0]] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === "__placeholder__") notFound();

  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const [settings, related, products] = await Promise.all([
    getSiteSettings(),
    getRelatedArticles({
      slug: article.slug,
      categoryId: article.category_id,
      keywords: article.seo_keywords,
    }),
    getAffiliateProducts(),
  ]);
  const siteName = settings?.site?.name ?? "Fashion";
  const relatedProducts = pickRelatedProducts(
    article.seo_keywords,
    products,
    4
  );

  return (
    <article className="pb-16 sm:pb-24">
      <nav aria-label="Breadcrumb" className="container-wide pb-2 pt-6 sm:pt-8">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md text-muted">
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
              href="/blog"
              className="inline-flex min-h-tap items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="inline-flex min-h-tap items-center text-foreground">
            {article.title}
          </li>
        </ol>
      </nav>

      <ArticleLayout article={article} />

      <div className="container-page mx-auto mt-12 max-w-[680px]">
        <div className="border-y border-line py-4 text-label-md text-muted">
          <p>
            Terbit: {formatDate(article.published_at || article.created_at)}
            {article.updated_at &&
              article.updated_at !== article.created_at &&
              ` • Diperbarui: ${formatDate(article.updated_at)}`}
          </p>
        </div>
      </div>

      <ArticleProducts products={relatedProducts} />

      {related.length > 0 && (
        <section className="container-wide mt-16 border-t border-line pt-12 sm:mt-20">
          <SectionHeading
            eyebrow="Lanjut Membaca"
            title="Artikel Terkait"
            description="Baca juga artikel lain yang sejalan dengan topik ini."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}

      {/* JSON-LD */}
      {jsonLdItems([
        articleJsonLd(article, siteName),
        breadcrumbJsonLd([
          { name: "Beranda", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: article.title, path: `/blog/${article.slug}` },
        ]),
      ]).map((ld) => (
        <script
          key={ld.key}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ld.html }}
        />
      ))}
    </article>
  );
}