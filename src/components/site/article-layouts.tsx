import Link from "next/link";
import type { Article, GalleryImage } from "@/lib/types";
import { imageUrl } from "@/lib/image";
import { cn, formatDate, readingTime } from "@/lib/utils";
import { insertSectionImages } from "@/lib/article-sections";

function CategoryBadge({
  article,
  onDark = false,
  variant = "pill",
}: {
  article: Article;
  onDark?: boolean;
  variant?: "pill" | "plain";
}) {
  if (!article.category) return null;
  if (variant === "plain") {
    return (
      <Link
        href={`/kategori/${article.category.slug}`}
        className="inline-flex min-h-tap items-center text-label-md font-semibold uppercase tracking-[0.14em] text-accent transition-colors hover:text-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {article.category.name}
      </Link>
    );
  }
  return (
    <Link
      href={`/kategori/${article.category.slug}`}
      className={cn(
        "inline-flex min-h-tap items-center rounded-full px-4 text-label-md font-semibold uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2",
        onDark
          ? "bg-background text-foreground hover:bg-accent-container focus-visible:ring-background"
          : "border border-line bg-surface-container text-foreground hover:border-foreground focus-visible:ring-accent"
      )}
    >
      {article.category.name}
    </Link>
  );
}

function ArticleMeta({
  article,
  onDark = false,
}: {
  article: Article;
  onDark?: boolean;
}) {
  const published = article.published_at || article.created_at;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md",
        onDark ? "text-background/80" : "text-muted"
      )}
    >
      <time dateTime={published}>{formatDate(published)}</time>
      <span aria-hidden="true">•</span>
      <span>{readingTime(article.content_html)} menit baca</span>
    </div>
  );
}

function ArticleContent({
  article,
  className,
}: {
  article: Article;
  className?: string;
}) {
  return (
    <div
      className={cn("tiptap-content", className)}
      dangerouslySetInnerHTML={{
        __html: insertSectionImages(article.content_html ?? "", article.section_images),
      }}
    />
  );
}

function GalleryGrid({
  items,
  className = "",
}: {
  items: GalleryImage[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className={`mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 ${className}`}>
      {items.map((img, i) => (
        <figure
          key={`${img.url}-${i}`}
          className="overflow-hidden rounded-card border border-line bg-surface-container"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl(img.url, 800, 600)}
            alt={img.alt || `Gambar ${i + 1}`}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </figure>
      ))}
    </div>
  );
}

function GalleryStrip({ items }: { items: GalleryImage[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-10">
      <p className="mb-3 text-label-sm uppercase tracking-[0.18em] text-muted">
        Galeri
      </p>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
        {items.map((img, i) => (
          <figure
            key={`${img.url}-${i}`}
            className="w-60 shrink-0 snap-start overflow-hidden rounded-card border border-line bg-surface-container sm:w-72"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(img.url, 600, 450)}
              alt={img.alt || `Gambar ${i + 1}`}
              width={600}
              height={450}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] h-full w-full object-cover"
            />
          </figure>
        ))}
      </div>
    </div>
  );
}

function ClassicLayout({ article }: { article: Article }) {
  return (
    <div className="container-page pb-4 pt-6 sm:pt-10">
      <header className="mx-auto max-w-3xl text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          <CategoryBadge article={article} variant="plain" />
          <span aria-hidden="true" className="h-4 w-px bg-line" />
          <ArticleMeta article={article} />
        </div>
        <h1 className="mt-6 text-balance font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-display-md lg:text-display-lg">
          {article.title}
        </h1>
      </header>

      {article.cover_image && (
        <figure className="mx-auto mt-10 max-w-4xl">
          <div className="aspect-[16/9] overflow-hidden rounded-card border border-line bg-surface-container">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(article.cover_image, 1600, 900)}
              alt={article.title}
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </figure>
      )}

      <div className="mx-auto mt-12 max-w-[680px]">
        <ArticleContent article={article} />
        <GalleryGrid items={article.gallery} />
      </div>
    </div>
  );
}

function HeroLayout({ article }: { article: Article }) {
  return (
    <>
      <header className="relative flex min-h-[440px] items-end overflow-hidden bg-section-dark sm:min-h-[540px]">
        {article.cover_image && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl(article.cover_image, 1600, 900)}
              alt={article.title}
              width={1600}
              height={900}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-section-dark via-section-dark/70 to-section-dark/20" />
          </>
        )}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pb-16 lg:px-8">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <CategoryBadge article={article} onDark />
              <ArticleMeta article={article} onDark />
            </div>
            <h1 className="mt-5 text-balance font-serif text-4xl font-bold leading-[1.08] tracking-tight text-background sm:text-display-md lg:text-display-lg">
              {article.title}
            </h1>
            {article.excerpt && (
              <p className="mt-4 max-w-2xl text-pretty text-body-lg leading-relaxed text-background/85">
                {article.excerpt}
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto mt-12 w-full max-w-[680px] px-4 sm:px-6">
        <ArticleContent article={article} />
        <GalleryGrid items={article.gallery} />
      </div>
    </>
  );
}

function MagazineLayout({ article }: { article: Article }) {
  return (
    <div className="container-page pb-4 pt-6 sm:pt-10">
      <header className="grid items-center gap-8 border-b border-line pb-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <CategoryBadge article={article} variant="plain" />
            <ArticleMeta article={article} />
          </div>
          <h1 className="mt-6 text-balance font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-display-md lg:text-display-lg">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="mt-4 max-w-prose text-pretty text-body-md leading-relaxed text-muted">
              {article.excerpt}
            </p>
          )}
        </div>

        {article.cover_image && (
          <figure className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-card border border-line bg-surface-container">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl(article.cover_image, 1200, 900)}
                alt={article.title}
                width={1200}
                height={900}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
          </figure>
        )}
      </header>

      <div className="mx-auto mt-12 max-w-[680px]">
        <ArticleContent article={article} className="article-dropcap" />
        <GalleryStrip items={article.gallery} />
      </div>
    </div>
  );
}

export function ArticleLayout({ article }: { article: Article }) {
  const template = article.template || "classic";
  if (template === "hero") return <HeroLayout article={article} />;
  if (template === "magazine") return <MagazineLayout article={article} />;
  return <ClassicLayout article={article} />;
}
