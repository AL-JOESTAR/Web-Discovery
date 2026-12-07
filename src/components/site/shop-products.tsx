"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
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

function getPageItems(total: number, current: number): (number | "ellipsis")[] {
  const all = Array.from({ length: total }, (_, i) => i + 1);
  if (total <= 7) return all;
  const around = all.filter(
    (p) => p === 1 || p === total || Math.abs(p - current) <= 1
  );
  return around.reduce<(number | "ellipsis")[]>((acc, p, i) => {
    if (i > 0 && p - around[i - 1] > 1) acc.push("ellipsis");
    acc.push(p);
    return acc;
  }, []);
}

function FilterRadio({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex min-h-tap cursor-pointer items-center gap-3 text-body-sm text-foreground">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 shrink-0 accent-accent"
      />
      <span>{label}</span>
    </label>
  );
}

function FilterFields({
  idPrefix,
  kategoriOptions,
  marketplaceOptions,
  kategori,
  marketplace,
  budget,
  onKategori,
  onMarketplace,
  onBudget,
}: {
  idPrefix: string;
  kategoriOptions: string[];
  marketplaceOptions: MarketplaceKey[];
  kategori: string;
  marketplace: MarketplaceKey;
  budget: BudgetKey;
  onKategori: (value: string) => void;
  onMarketplace: (value: MarketplaceKey) => void;
  onBudget: (value: BudgetKey) => void;
}) {
  return (
    <div className="mt-5 space-y-6">
      <fieldset>
        <legend className="text-label-sm uppercase tracking-[0.15em] text-muted">
          Kategori
        </legend>
        <div className="mt-1">
          <FilterRadio
            name={`${idPrefix}-kategori`}
            label="Semua kategori"
            checked={kategori === ""}
            onChange={() => onKategori("")}
          />
          {kategoriOptions.map((option) => (
            <FilterRadio
              key={option}
              name={`${idPrefix}-kategori`}
              label={option}
              checked={kategori === option}
              onChange={() => onKategori(option)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-label-sm uppercase tracking-[0.15em] text-muted">
          Marketplace
        </legend>
        <div className="mt-1">
          <FilterRadio
            name={`${idPrefix}-marketplace`}
            label="Semua marketplace"
            checked={marketplace === ""}
            onChange={() => onMarketplace("")}
          />
          {marketplaceOptions.map((option) => (
            <FilterRadio
              key={option}
              name={`${idPrefix}-marketplace`}
              label={option === NO_MARKETPLACE ? "Tanpa marketplace" : option}
              checked={marketplace === option}
              onChange={() => onMarketplace(option)}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-label-sm uppercase tracking-[0.15em] text-muted">
          Rentang Harga
        </legend>
        <div className="mt-1">
          {BUDGET_OPTIONS.map((option) => (
            <FilterRadio
              key={option.value}
              name={`${idPrefix}-budget`}
              label={option.label}
              checked={budget === option.value}
              onChange={() => onBudget(option.value)}
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}

function FilterChip({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClear}
      aria-label={`Hapus filter ${label}`}
      className="inline-flex min-h-tap items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-label-md text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      {label}
      <X size={14} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}

export function ShopProducts({ products }: { products: AffiliateLink[] }) {
  const [query, setQuery] = useState("");
  const [kategori, setKategori] = useState("");
  const [marketplace, setMarketplace] = useState<MarketplaceKey>("");
  const [budget, setBudget] = useState<BudgetKey>("");
  const [sort, setSort] = useState<SortKey>("");
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);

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
  const start = filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const end = Math.min(safePage * PAGE_SIZE, filtered.length);
  const pageItems = getPageItems(totalPages, safePage);
  const activeFilterCount =
    (query.trim() ? 1 : 0) +
    (kategori ? 1 : 0) +
    (marketplace ? 1 : 0) +
    (budget ? 1 : 0);
  const budgetLabel =
    BUDGET_OPTIONS.find((option) => option.value === budget)?.label ?? "";

  const topRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);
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

  useEffect(() => {
    if (!sheetOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    const filterButton = filterButtonRef.current;
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = "";
      filterButton?.focus();
    };
  }, [sheetOpen]);

  function resetFilters() {
    setQuery("");
    setKategori("");
    setMarketplace("");
    setBudget("");
    setPage(1);
  }

  const filterProps = {
    kategoriOptions,
    marketplaceOptions,
    kategori,
    marketplace,
    budget,
    onKategori: (value: string) => {
      setKategori(value);
      setPage(1);
    },
    onMarketplace: (value: MarketplaceKey) => {
      setMarketplace(value);
      setPage(1);
    },
    onBudget: (value: BudgetKey) => {
      setBudget(value);
      setPage(1);
    },
  };

  return (
    <div className="scroll-mt-nav" ref={topRef}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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
        <div className="flex items-center gap-2">
          <button
            ref={filterButtonRef}
            type="button"
            onClick={() => setSheetOpen(true)}
            className="inline-flex min-h-tap shrink-0 items-center gap-2 rounded-control border border-line bg-surface px-4 text-label-md font-semibold text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background lg:hidden"
          >
            <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
            Filter
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1 text-[11px] font-semibold tabular-nums text-background">
                {activeFilterCount}
              </span>
            )}
          </button>
          <select
            className="select min-h-tap w-full sm:w-56"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as SortKey);
              setPage(1);
            }}
            aria-label="Urutkan"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-panel border border-line bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-label-md font-semibold uppercase tracking-[0.12em] text-foreground">
                Filter Produk
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-tap items-center px-1 text-label-sm font-semibold text-muted underline decoration-line underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Reset
              </button>
            </div>
            <FilterFields idPrefix="sidebar" {...filterProps} />
          </div>
        </aside>

        <div className="min-w-0">
          {filtered.length === 0 ? (
            <div className="rounded-panel border border-dashed border-line bg-surface-container-low px-6 py-16 text-center">
              <p className="font-serif text-headline-sm text-foreground">
                Tidak ada produk yang cocok.
              </p>
              <p className="mt-2 text-body-sm text-muted">
                Coba ubah kata kunci, kategori, atau budget.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2">
                  {query.trim() && (
                    <FilterChip
                      label={`"${query.trim()}"`}
                      onClear={() => {
                        setQuery("");
                        setPage(1);
                      }}
                    />
                  )}
                  {kategori && (
                    <FilterChip
                      label={kategori}
                      onClear={() => {
                        setKategori("");
                        setPage(1);
                      }}
                    />
                  )}
                  {marketplace && (
                    <FilterChip
                      label={
                        marketplace === NO_MARKETPLACE
                          ? "Tanpa marketplace"
                          : marketplace
                      }
                      onClear={() => {
                        setMarketplace("");
                        setPage(1);
                      }}
                    />
                  )}
                  {budget && (
                    <FilterChip
                      label={budgetLabel}
                      onClear={() => {
                        setBudget("");
                        setPage(1);
                      }}
                    />
                  )}
                </div>
                <p
                  className="text-label-md text-muted sm:text-right"
                  aria-live="polite"
                >
                  Menampilkan {start}&ndash;{end} dari {filtered.length} produk
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 md:grid-cols-3 lg:gap-x-5 lg:gap-y-10">
                {visible.map((product) => (
                  <ProductCard key={product.id} product={product} compact />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Navigasi halaman katalog"
                  className="mt-14 flex items-center justify-between gap-2 border-t border-line pt-8"
                >
                  <button
                    type="button"
                    onClick={() => setPage(safePage - 1)}
                    disabled={safePage <= 1}
                    aria-label="Halaman sebelumnya"
                    className="inline-flex min-h-tap shrink-0 items-center gap-2 rounded-control border border-line px-3 text-label-md font-semibold transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 sm:px-4"
                  >
                    <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
                    <span className="hidden sm:inline">Sebelumnya</span>
                  </button>
                  <div className="flex flex-nowrap items-center justify-center gap-1.5 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPage(item)}
                          aria-label={`Halaman ${item}`}
                          aria-current={item === safePage ? "page" : undefined}
                          className={
                            item === safePage
                              ? "inline-flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-control border border-foreground bg-foreground px-3 text-label-lg font-semibold tabular-nums text-background"
                              : "inline-flex min-h-tap min-w-tap shrink-0 items-center justify-center rounded-control border border-line px-3 text-label-lg font-semibold tabular-nums text-foreground transition-colors hover:border-foreground hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          }
                        >
                          {item}
                        </button>
                      )
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPage(safePage + 1)}
                    disabled={safePage >= totalPages}
                    aria-label="Halaman berikutnya"
                    className="inline-flex min-h-tap shrink-0 items-center gap-2 rounded-control border border-line px-3 text-label-md font-semibold transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 sm:px-4"
                  >
                    <span className="hidden sm:inline">Berikutnya</span>
                    <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {sheetOpen && (
      <dialog
        ref={dialogRef}
        aria-labelledby="filter-sheet-title"
        onCancel={(e) => {
          e.preventDefault();
          setSheetOpen(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) setSheetOpen(false);
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85vh] w-full max-w-none overflow-y-auto rounded-t-panel border border-line bg-surface p-0 text-foreground backdrop:bg-black/40 lg:hidden"
      >
        <div className="p-5 pb-8">
          <div className="flex items-center justify-between gap-4">
            <h2
              id="filter-sheet-title"
              className="font-serif text-headline-sm text-foreground"
            >
              Filter Produk
            </h2>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label="Tutup filter"
              className="inline-flex h-tap w-tap items-center justify-center rounded-full border border-line text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X size={18} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <FilterFields idPrefix="sheet" {...filterProps} />

          <div className="mt-8 flex items-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="btn-ghost flex-1 px-4"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              className="btn-primary flex-1 px-4"
            >
              Terapkan
            </button>
          </div>
        </div>
      </dialog>
      )}
    </div>
  );
}
