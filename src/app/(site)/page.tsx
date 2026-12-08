import Link from "next/link";
import { ArrowRight, SearchCheck, Shirt, Tag } from "lucide-react";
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

      {products.length > 0 && <ProductSearch products={products} preview />}

      {categories.length > 0 && (
        <section aria-label="Kategori gaya">
          <div className="container-wide flex gap-2 overflow-x-auto pb-3 pt-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:flex-wrap sm:overflow-visible [&::-webkit-scrollbar]:hidden">
            <Link
              href="/blog"
              className="inline-flex min-h-tap shrink-0 items-center rounded-full border border-foreground bg-foreground px-4 text-label-lg text-background transition-colors hover:bg-accent hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Semua Artikel
            </Link>
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/kategori/${category.slug}`}
                className="inline-flex min-h-tap shrink-0 items-center rounded-full border border-line bg-transparent px-4 text-label-lg text-foreground transition-colors hover:border-foreground hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        id="artikel-terkini"
        className="scroll-mt-24 border-t border-line"
      >
        <div className="container-wide py-16 lg:py-24">
          <SectionHeading
            eyebrow="Jurnal & Artikel"
            title="Artikel Terkini"
            description="Inspirasi fashion terbaru untuk harimu."
            actionHref="/blog"
            actionLabel="Lihat semua"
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
            <div className="mt-10 flex flex-col gap-10">
              <ArticleCard article={articles[0]} featured compactMeta />
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">
                {articles.slice(1).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="bare"
                    compactMeta
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {landing.about.title && (
        <section className="border-t border-line">
          <div className="container-wide grid items-stretch gap-6 py-16 sm:gap-8 lg:grid-cols-12 lg:gap-10 lg:py-24">
            <div className="lg:col-span-5">
              {landing.about.image ? (
                <div className="aspect-[4/3] h-full w-full overflow-hidden rounded-panel border border-line bg-surface-container">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl(landing.about.image, 1000, 750)}
                    alt={landing.about.title}
                    width={1000}
                    height={750}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="relative flex aspect-[4/3] h-full w-full flex-col items-center justify-center overflow-hidden rounded-panel border border-line bg-accent-container p-8 text-center text-on-accent-container sm:p-10">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-8 top-8 border-t border-on-accent-container/25"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-8 bottom-8 border-t border-on-accent-container/25"
                  />
                  <p className="font-serif text-4xl leading-tight sm:text-5xl">
                    {name}
                  </p>
                  <p className="mt-3 text-label-sm uppercase tracking-[0.2em]">
                    Fitzura Journal
                  </p>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center rounded-panel bg-surface-container-low p-6 sm:p-10 lg:col-span-7 lg:p-12">
              <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
                Tentang
              </p>
              <h2 className="mt-2 font-serif text-headline-lg-mobile text-foreground text-balance md:text-headline-lg">
                {landing.about.title}
              </h2>
              <p className="mt-4 max-w-prose text-body-md text-muted text-pretty sm:text-body-lg">
                {landing.about.content}
              </p>
              <Link
                href="/tentang-kami"
                className="mt-6 inline-flex min-h-tap items-center gap-2 self-start text-label-lg font-semibold text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-low"
              >
                Pelajari lebih lanjut
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {landing.features.items.length > 0 && (
        <section className="border-t border-line">
          <div className="container-wide py-16 lg:py-24">
            <SectionHeading
              eyebrow="Pendekatan Kami"
              title={landing.features.title}
              description={landing.features.subtitle}
            />
            <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:gap-10">
              {landing.features.items.map((feature, index) => {
                const Icon = [Shirt, SearchCheck, Tag][index % 3];
                return (
                  <div key={feature.title} className="border-t border-line pt-6">
                    <Icon
                      size={22}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-accent"
                    />
                    <p className="mt-5 font-serif text-headline-sm text-foreground">
                      {feature.title}
                    </p>
                    <p className="mt-2 text-body-sm text-muted">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {landing.newsletter.title && (
        <section className="bg-section-dark px-4 py-16 text-background lg:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-label-sm uppercase tracking-[0.2em] text-inverse-muted">
                Newsletter
              </p>
              <h2 className="mt-2 max-w-lg font-serif text-headline-lg-mobile text-balance md:text-headline-lg">
                {landing.newsletter.title}
              </h2>
              <p className="mt-3 max-w-md text-body-md text-inverse-muted">
                {landing.newsletter.subtitle}
              </p>
            </div>
            <form className="w-full max-w-md lg:justify-self-end">
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="email"
                  placeholder="email kamu"
                  aria-label="Email"
                  className="min-h-tap w-full rounded-control border border-white/25 bg-white/10 px-4 text-body-sm text-white outline-none placeholder:text-inverse-muted focus:border-accent focus:ring-2 focus:ring-accent/40"
                />
                <button type="submit" className="btn-primary shrink-0">
                  Berlangganan
                </button>
              </div>
              <p className="mt-3 text-label-md text-inverse-muted">
                Tanpa spam. Berhenti berlangganan kapan saja.
              </p>
            </form>
          </div>
        </section>
      )}
    </>
  );
}
