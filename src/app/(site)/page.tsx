import Link from "next/link";
import {
  getLandingContent,
  getPublishedArticles,
  getCategories,
  getSiteSettings,
  getAffiliateProducts,
} from "@/lib/db";
import { ArticleCard } from "@/components/site/article-card";
import { SectionHeading } from "@/components/site/section-heading";
import { Hero } from "@/components/site/hero";
import { ProductSearch } from "@/components/site/product-search";
import { imageUrl } from "@/lib/image";

export default async function HomePage() {
  const [landing, articles, categories, settings, products] = await Promise.all([
    getLandingContent(),
    getPublishedArticles(5),
    getCategories(),
    getSiteSettings(),
    getAffiliateProducts(),
  ]);
  const site = settings?.site;
  const name = site?.name ?? "Fashion";

  return (
    <>
      <Hero
        name={name}
        title={landing.hero.title}
        subtitle={landing.hero.subtitle}
        ctaText={landing.hero.cta_text || "Jelajahi Artikel"}
        ctaLink={landing.hero.cta_link || "/blog"}
        image={landing.hero.image}
      />

      {products.length > 0 && <ProductSearch products={products} />}

      {categories.length > 0 && (
        <section aria-label="Kategori gaya" className="border-b border-line">
          <div className="container-wide flex gap-2 overflow-x-auto py-5 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="inline-flex min-h-tap shrink-0 items-center rounded-full border border-line bg-surface px-4 text-label-lg text-foreground transition-colors hover:border-foreground hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        id="artikel-terkini"
        className="container-wide scroll-mt-24 border-b border-line py-14 sm:py-20"
      >
        <SectionHeading
          eyebrow="Terbaru"
          title="Artikel Terkini"
          description="Inspirasi fashion terbaru untuk harimu."
          actionHref="/blog"
          actionLabel="Lihat Semua"
        />
        {articles.length === 0 ? (
          <div className="mt-10 rounded-card border border-dashed border-line bg-surface p-12 text-center">
            <p className="font-serif text-lg text-muted">
              Belum ada artikel yang dipublikasikan.
            </p>
            <p className="mt-1 text-body-sm text-muted">
              Artikel baru akan muncul di sini setelah publish dari dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-10 flex flex-col gap-6">
            <ArticleCard article={articles[0]} featured />
            <div className="grid gap-6 sm:grid-cols-2">
              {articles.slice(1).map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        )}
      </section>

      {landing.about.title && (
        <section className="border-b border-line">
          <div className="container-wide grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              {landing.about.image ? (
                <div className="aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl(landing.about.image, 1000, 750)}
                    alt={landing.about.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex aspect-[4/3] w-full items-center justify-center rounded-card border border-line bg-accent-container font-serif text-4xl text-on-accent-container">
                  {name}
                </div>
              )}
            </div>
            <div className="lg:col-span-6">
              <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
                Tentang
              </p>
              <h2 className="mt-2 font-serif text-headline-lg-mobile text-foreground text-balance md:text-headline-lg">
                {landing.about.title}
              </h2>
              <p className="mt-4 max-w-prose text-body-md text-muted text-pretty sm:text-body-lg">
                {landing.about.content}
              </p>
            </div>
          </div>
        </section>
      )}

      {landing.features.items.length > 0 && (
        <section className="container-wide border-b border-line py-14 sm:py-20">
          <SectionHeading
            eyebrow="Keunggulan"
            title={landing.features.title}
            description={landing.features.subtitle}
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {landing.features.items.map((feature) => (
              <div
                key={feature.title}
                className="rounded-card border border-line bg-surface p-6 sm:p-8"
              >
                <p className="font-serif text-title-lg text-foreground">
                  {feature.title}
                </p>
                <p className="mt-3 text-body-sm text-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {landing.newsletter.title && (
        <section className="bg-section-dark px-4 py-14 text-background sm:py-20">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-label-sm uppercase tracking-[0.2em] text-inverse-muted">
              Newsletter
            </p>
            <h2 className="mt-2 font-serif text-headline-lg-mobile text-balance md:text-headline-lg">
              {landing.newsletter.title}
            </h2>
            <p className="mt-3 text-body-md text-inverse-muted">
              {landing.newsletter.subtitle}
            </p>
            <form className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
              <input
                type="email"
                placeholder="email kamu"
                aria-label="Email"
                className="min-h-tap w-full rounded-control border border-white/25 bg-white/10 px-4 text-body-sm text-white outline-none placeholder:text-inverse-muted focus:border-accent focus:ring-2 focus:ring-accent/40"
              />
              <button type="submit" className="btn-primary shrink-0">
                Daftar
              </button>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
