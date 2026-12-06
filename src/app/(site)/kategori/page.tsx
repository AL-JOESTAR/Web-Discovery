import type { Metadata } from "next";
import Link from "next/link";
import { getCategories } from "@/lib/db";
import { getSiteUrl } from "@/lib/config";
import { PageHero } from "@/components/site/page-hero";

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
          eyebrow="Kategori"
          title="Jelajahi Berdasarkan Topik"
          description="Pilih kategori yang ingin kamu baca."
        />
      </section>

      <section className="container-wide py-10 sm:py-14">
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/kategori/${category.slug}`}
              className="group flex min-h-36 flex-col justify-between gap-6 rounded-card border border-line bg-surface p-6 transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:p-8"
            >
              <div>
                <h2 className="font-serif text-headline-sm font-semibold tracking-tight text-foreground text-balance transition-colors group-hover:text-accent sm:text-headline-md">
                  {category.name}
                </h2>
                {category.description && (
                  <p className="mt-2 line-clamp-2 text-body-sm text-muted sm:text-body-md">
                    {category.description}
                  </p>
                )}
              </div>
              <span className="self-end text-xl leading-none text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent motion-reduce:transition-none">
                &rarr;
              </span>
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
