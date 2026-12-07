import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategories } from "@/lib/db";
import { getSiteUrl } from "@/lib/config";
import { PageHero } from "@/components/site/page-hero";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Kategori",
    description:
      "Jelajahi kategori artikel fashion dan gaya hidup.",
    alternates: { canonical: `${getSiteUrl()}/kategori` },
    openGraph: { type: "website", url: `${getSiteUrl()}/kategori` },
  };
}

export default async function KategoriPage() {
  const categories = await getCategories();

  return (
    <div className="pb-16 sm:pb-24">
      <section className="container-wide border-b border-line pb-8 pt-10 sm:pb-10 sm:pt-14">
        <PageHero
          align="left"
          size="display"
          eyebrow="Topik Kurasi"
          title="Jelajahi Berdasarkan Topik"
          description="Pilih kategori yang ingin kamu baca. Dari lemari kapsul hingga streetwear tropis, semuanya terkurasi."
        />
      </section>

      <section className="container-wide py-10 sm:py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
          {categories.map((category, index) => (
            <Link
              key={category.id}
              href={`/kategori/${category.slug}`}
              className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div
                className={cn(
                  "relative flex aspect-[4/3] flex-col justify-between overflow-hidden border-b border-line p-6 sm:p-8",
                  index % 2 === 0
                    ? "bg-accent-container text-on-accent-container"
                    : "bg-surface-container text-foreground"
                )}
              >
                <div className="flex items-center gap-4 text-label-sm uppercase tracking-[0.2em] opacity-80">
                  <span>Topik {String(index + 1).padStart(2, "0")}</span>
                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-current opacity-30"
                  />
                </div>
                <p
                  aria-hidden="true"
                  className="max-w-[12ch] font-serif text-[2.5rem] font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl"
                >
                  {category.name}
                </p>
                <div className="flex items-end justify-between gap-4">
                  <span className="text-label-sm uppercase tracking-[0.2em] opacity-60">
                    Fitzura Journal
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-current/30 transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1 motion-reduce:transition-none"
                  >
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-serif text-headline-md font-semibold tracking-tight text-foreground text-balance transition-colors group-hover:text-accent">
                    {category.name}
                  </h2>
                </div>
                {category.description && (
                  <p className="mt-3 line-clamp-2 text-body-sm text-muted sm:text-body-md">
                    {category.description}
                  </p>
                )}
                <span className="mt-6 inline-flex items-center gap-2 text-label-md font-semibold uppercase tracking-[0.1em] text-accent">
                  Lihat kategori
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
          {categories.length === 0 && (
            <div className="col-span-full rounded-panel border border-dashed border-line bg-surface-container-low px-6 py-14 text-center">
              <p className="font-serif text-headline-sm text-muted">
                Belum ada kategori.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
