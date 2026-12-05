"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ProductCard } from "@/components/site/product-card";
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
}: {
  products: AffiliateLink[];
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
    <section id="cari-produk" className="scroll-mt-24 border-b border-line">
      <div className="container-wide py-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
            Cari Produk
          </p>
          <h2 className="mt-2 font-serif text-headline-lg-mobile text-foreground text-balance md:text-headline-lg">
            Rekomendasi Produk
          </h2>
          <p className="mt-3 text-body-md text-muted">
            Temukan produk fashion pilihan dari tautan afiliasi kami.
          </p>
        </div>

        <div
          className="mt-8 grid scroll-mt-24 gap-3 md:grid-cols-12"
          ref={topRef}
        >
          <div className="relative min-w-0 self-start md:col-span-5 xl:col-span-4">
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:col-span-7 md:gap-3 xl:col-span-8 xl:grid-cols-4">
            <select
              className="select min-h-tap px-3"
              value={kategori}
              onChange={(e) => {
                setKategori(e.target.value);
                setPage(1);
              }}
              aria-label="Filter kategori"
            >
              <option value="">Semua kategori</option>
              {kategoriOptions.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <select
              className="select min-h-tap px-3"
              value={marketplace}
              onChange={(e) => {
                setMarketplace(e.target.value as MarketplaceKey);
                setPage(1);
              }}
              aria-label="Filter marketplace"
            >
              <option value="">Semua marketplace</option>
              {marketplaceOptions.map((m) => (
                <option key={m} value={m}>
                  {m === NO_MARKETPLACE ? "Tanpa marketplace" : m}
                </option>
              ))}
            </select>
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
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md rounded-card border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-serif text-lg text-muted">
              Tidak ada produk yang cocok.
            </p>
            <p className="mt-1 text-body-sm text-muted">
              Coba ubah kata kunci, kategori, atau budget.
            </p>
          </div>
        ) : (
          <>
            <p className="mt-8 text-label-md text-muted" aria-live="polite">
              Menampilkan {visible.length} dari {filtered.length} produk
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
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

            <div className="mt-8 text-center">
              <Link href="/katalog" className="btn-primary">
                Muat Semua Produk
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
