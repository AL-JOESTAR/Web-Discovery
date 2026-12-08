"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/site/product-card";
import { SectionHeading } from "@/components/site/section-heading";
import {
  BUDGET_OPTIONS,
  SORT_OPTIONS,
  filterProducts,
  getKategoriOptions,
  getMarketplaceOptions,
  type BudgetKey,
  type SortKey,
} from "@/lib/product-filter";
import { NO_MARKETPLACE, type MarketplaceKey } from "@/lib/marketplace";
import type { AffiliateLink } from "@/lib/types";

export const PAGE_SIZE = 8;

export function ProductSearch({
  products,
  preview = false,
}: {
  products: AffiliateLink[];
  preview?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("");
  const [marketplace, setMarketplace] = useState<MarketplaceKey>("");
  const [budget, setBudget] = useState<BudgetKey>("");
  const [sort, setSort] = useState<SortKey>("");
  const [page, setPage] = useState(1);

  const kategoriOptions = useMemo(() => getKategoriOptions(products), [products]);
  const marketplaceOptions = useMemo(
    () => getMarketplaceOptions(products),
    [products]
  );

  const filtered = useMemo(
    () => filterProducts(products, { query, kategori, marketplace, budget, sort }),
    [products, query, kategori, marketplace, budget, sort]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const visible = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const topRef = useRef<HTMLDivElement>(null);
  const prevPage = useRef(safePage);

  useEffect(() => {
    if (prevPage.current === safePage) return;
    prevPage.current = safePage;
    topRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }, [safePage]);

  return (
    <section id="cari-produk" className="scroll-mt-24 border-t border-line">
      <div
        className={
          preview
            ? "container-wide pt-16 pb-8 lg:pt-24 lg:pb-10"
            : "container-wide py-16 lg:py-24"
        }
      >
        <SectionHeading
          eyebrow="Katalog Afiliasi"
          title="Rekomendasi Produk"
          description="Temukan produk fashion pilihan dari tautan afiliasi kami."
          actionHref="/katalog"
          actionLabel="Lihat semua"
        />

        <div
          className="mt-8 grid scroll-mt-24 gap-3 md:grid-cols-12"
          ref={topRef}
        >
          <div
            className={
              preview
                ? "relative min-w-0 self-start md:col-span-6"
                : "relative min-w-0 self-start md:col-span-4"
            }
          >
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari produk..."
              aria-label="Cari produk"
              className="input min-h-tap w-full pl-11"
            />
          </div>
          <div
            className={
              preview
                ? "grid grid-cols-1 gap-2 sm:grid-cols-2 md:col-span-6 md:gap-3"
                : "grid grid-cols-1 gap-2 sm:grid-cols-2 md:col-span-8 md:gap-3 xl:grid-cols-4"
            }
          >
            <select
              className="select min-h-tap px-3"
              value={marketplace}
              onChange={(e) => {
                setMarketplace(e.target.value as MarketplaceKey);
                setPage(1);
              }}
              aria-label="Filter marketplace"
            >
              <option value="">Semua Marketplace</option>
              {marketplaceOptions.map((m) => (
                <option key={m} value={m}>
                  {m === NO_MARKETPLACE ? "Tanpa marketplace" : m}
                </option>
              ))}
            </select>
            <select
              className="select min-h-tap px-3"
              value={kategori}
              onChange={(e) => {
                setKategori(e.target.value);
                setPage(1);
              }}
              aria-label="Filter kategori"
            >
              <option value="">Semua Kategori</option>
              {kategoriOptions.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            {!preview && (
              <>
                <select
                  className="select min-h-tap px-3"
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value as BudgetKey);
                    setPage(1);
                  }}
                  aria-label="Filter budget"
                >
                  {BUDGET_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <select
                  className="select min-h-tap px-3"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as SortKey);
                    setPage(1);
                  }}
                  aria-label="Urutkan"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-card border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-serif text-lg text-muted">
              Tidak ada produk yang cocok.
            </p>
            <p className="mt-1 text-body-sm text-muted">
              Coba ubah kata kunci, kategori, atau marketplace.
            </p>
          </div>
        ) : (
          <>
            <p
              className={
                preview
                  ? "sr-only"
                  : "mt-8 text-label-md text-muted"
              }
              aria-live="polite"
            >
              Menampilkan {visible.length} dari {filtered.length} produk
            </p>
            {preview ? (
              <div
                role="region"
                aria-label="Produk rekomendasi"
                tabIndex={0}
                className="mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-4 lg:gap-6 [&::-webkit-scrollbar]:hidden"
              >
                {visible.map((product) => (
                  <div
                    key={product.id}
                    className="w-[72%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-4.5rem)/4)]"
                  >
                    <ProductCard product={product} compact />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>
            )}

            {!preview && totalPages > 1 && (
              <nav className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage <= 1}
                  className="btn-ghost px-4 disabled:pointer-events-none disabled:opacity-40"
                  aria-disabled={safePage <= 1}
                >
                  &larr; Sebelumnya
                </button>
                <span className="px-2 text-body-sm text-muted">
                  Halaman {safePage} dari {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage >= totalPages}
                  className="btn-ghost px-4 disabled:pointer-events-none disabled:opacity-40"
                  aria-disabled={safePage >= totalPages}
                >
                  Selanjutnya &rarr;
                </button>
              </nav>
            )}

          </>
        )}
      </div>
    </section>
  );
}
