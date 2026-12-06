"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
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

const PAGE_SIZE = 12;

export function ShopProducts({ products }: { products: AffiliateLink[] }) {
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
    <div className="scroll-mt-nav" ref={topRef}>
      <div className="rounded-panel border border-line bg-surface-container-low p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari produk..."
              aria-label="Cari produk"
              className="input min-h-tap w-full bg-surface pl-10"
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 lg:flex lg:flex-none">
            <select
              className="select min-h-tap lg:w-auto lg:min-w-44"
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
              className="select min-h-tap lg:w-auto lg:min-w-44"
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
              className="select min-h-tap lg:w-auto lg:min-w-44"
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
              className="select min-h-tap lg:w-auto lg:min-w-44"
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
      </div>

      {filtered.length === 0 ? (
        <div className="mx-auto mt-10 max-w-md rounded-panel border border-dashed border-line bg-surface-container-low px-6 py-16 text-center">
          <p className="font-serif text-headline-sm text-foreground">
            Tidak ada produk yang cocok.
          </p>
          <p className="mt-2 text-body-sm text-muted">
            Coba ubah kata kunci, kategori, atau budget.
          </p>
        </div>
      ) : (
        <>
          <p
            className="mt-8 text-label-md uppercase tracking-[0.15em] text-muted"
            aria-live="polite"
          >
            {filtered.length} produk ditemukan
          </p>
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 sm:gap-y-10 md:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Navigasi halaman katalog"
              className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row"
            >
              <button
                type="button"
                onClick={() => setPage(safePage - 1)}
                disabled={safePage <= 1}
                className="btn-ghost disabled:pointer-events-none disabled:opacity-40"
                aria-disabled={safePage <= 1}
              >
                &larr; Sebelumnya
              </button>
              <span className="text-label-md uppercase tracking-[0.15em] text-muted">
                Halaman {safePage} dari {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="btn-ghost disabled:pointer-events-none disabled:opacity-40"
                aria-disabled={safePage >= totalPages}
              >
                Selanjutnya &rarr;
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
