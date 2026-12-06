import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedArticlesPage, getCategories, getSiteSettings } from "@/lib/db";
import { getSiteUrl } from "@/lib/config";
import { cn } from "@/lib/utils";
import { ArticleCard } from "@/components/site/article-card";
import { PageHero } from "@/components/site/page-hero";

export const PAGE_SIZE = 9;

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const site = settings?.site;
  return {
    title: "Blog",
    description: site?.description ?? "Kumpulan artikel seputar fashion dan gaya hidup.",
    alternates: { canonical: `${getSiteUrl()}/blog` },
    openGraph: { type: "website", url: `${getSiteUrl()}/blog` },
  };
}

function buildHref({ page, kategori: k, all }: { page: number; kategori?: string; all?: boolean }) {
  const p = new URLSearchParams();
  if (!all && k) p.set("kategori", k);
  if (page > 1) p.set("halaman", String(page));
  const qs = p.toString();
  return `/blog${qs ? `?${qs}` : ""}`;
}

const chipBase =
  "inline-flex min-h-tap shrink-0 items-center rounded-full border px-4 text-label-md font-semibold uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ halaman?: string; kategori?: string }>;
}) {
  const { halaman, kategori } = await searchParams;
  const raw = Number.parseInt(halaman ?? "", 10);
  const page = Number.isFinite(raw) && raw > 0 ? raw : 1;
  const kategoriSlug = kategori?.trim() || undefined;

  const [result, categories] = await Promise.all([
    getPublishedArticlesPage({ page, pageSize: PAGE_SIZE, categorySlug: kategoriSlug }),
    getCategories(),
  ]);

  const { articles, totalPages } = result;
  const active = categories.find((c) => c.slug === kategoriSlug);

  return (
    <div className="pb-16 sm:pb-24">
      <section className="container-wide border-b border-line pb-8 pt-10 sm:pb-10 sm:pt-14">
        <PageHero
          align="left"
          eyebrow="Blog"
          title="Semua Artikel"
          description={
            active
              ? `Artikel di kategori "${active.name}".`
              : "Inspirasi dan panduan fashion terbaru untuk gayamu."
          }
        />
      </section>

      <nav
        aria-label="Filter kategori artikel"
        className="container-wide border-b border-line py-4"
      >
        <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
          <Link
            href="/blog"
            className={cn(
              chipBase,
              !kategoriSlug
                ? "border-foreground bg-foreground text-background"
                : "border-line bg-surface-container text-foreground hover:border-foreground"
            )}
          >
            Semua
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildHref({ page: 1, kategori: category.slug })}
              className={cn(
                chipBase,
                category.slug === kategoriSlug
                  ? "border-foreground bg-foreground text-background"
                  : "border-line bg-surface-container text-foreground hover:border-foreground"
              )}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </nav>

      <section className="container-wide py-10 sm:py-14">
        {articles.length === 0 ? (
          <div className="mx-auto mt-4 max-w-lg rounded-panel border border-dashed border-line bg-surface-container-low px-6 py-14 text-center">
            <p className="font-serif text-headline-sm text-muted">
              Belum ada artikel pada kategori ini.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman artikel"
            className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row"
          >
            <Link
              href={buildHref({ page: page - 1, kategori: kategoriSlug })}
              className={cn("btn-ghost", page <= 1 && "pointer-events-none opacity-40")}
              aria-disabled={page <= 1}
            >
              &larr; Sebelumnya
            </Link>
            <span className="text-label-md text-muted">
              Halaman {page} dari {totalPages}
            </span>
            <Link
              href={buildHref({ page: page + 1, kategori: kategoriSlug })}
              className={cn("btn-ghost", page >= totalPages && "pointer-events-none opacity-40")}
              aria-disabled={page >= totalPages}
            >
              Selanjutnya &rarr;
            </Link>
          </nav>
        )}
      </section>
    </div>
  );
}
