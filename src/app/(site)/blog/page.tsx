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
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);
  const around =
    totalPages <= 7
      ? pageNumbers
      : pageNumbers.filter(
          (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
        );
  const pageItems = around.reduce<(number | "ellipsis")[]>((acc, p, i) => {
    if (i > 0 && p - around[i - 1] > 1) acc.push("ellipsis");
    acc.push(p);
    return acc;
  }, []);

  return (
    <div className="pb-16 sm:pb-24">
      <section className="container-wide border-b border-line pb-8 pt-10 sm:pb-10 sm:pt-14">
        <PageHero
          align="left"
          size="display"
          eyebrow="Jurnal Editorial"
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
            Semua Artikel
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildHref({ page: 1, kategori: category.slug })}
              className={cn(
                chipBase,
                category.slug === kategoriSlug
                  ? "border-foreground bg-foreground text-background"
                  : "border-line bg-transparent text-foreground hover:border-foreground hover:bg-surface-container-low"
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
          <div className="space-y-6">
            <ArticleCard article={articles[0]} featured compactMeta priority />
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {articles.slice(1).map((article) => (
                <ArticleCard key={article.id} article={article} compactMeta />
              ))}
            </div>
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Navigasi halaman artikel"
            className="mt-12 border-t border-line pt-8"
          >
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
              <Link
                href={buildHref({ page: page - 1, kategori: kategoriSlug })}
                className={cn(
                  "btn-ghost hidden px-4 sm:inline-flex",
                  page <= 1 && "pointer-events-none opacity-40"
                )}
                aria-disabled={page <= 1}
              >
                &larr; Sebelumnya
              </Link>
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {pageItems.map((item, index) =>
                  item === "ellipsis" ? (
                    <span
                      key={`ellipsis-${index}`}
                      aria-hidden="true"
                      className="px-1 text-label-md text-muted"
                    >
                      &hellip;
                    </span>
                  ) : (
                    <Link
                      key={item}
                      href={buildHref({ page: item, kategori: kategoriSlug })}
                      aria-current={item === page ? "page" : undefined}
                      aria-label={`Halaman ${item}`}
                      className={cn(
                        "inline-flex min-h-tap min-w-tap items-center justify-center rounded-control border px-3 text-label-lg font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        item === page
                          ? "border-foreground bg-foreground text-background"
                          : "border-line text-foreground hover:border-foreground hover:bg-surface-container-low"
                      )}
                    >
                      {item}
                    </Link>
                  )
                )}
              </div>
              <Link
                href={buildHref({ page: page + 1, kategori: kategoriSlug })}
                className={cn(
                  "btn-ghost hidden px-4 sm:inline-flex",
                  page >= totalPages && "pointer-events-none opacity-40"
                )}
                aria-disabled={page >= totalPages}
              >
                Berikutnya &rarr;
              </Link>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
