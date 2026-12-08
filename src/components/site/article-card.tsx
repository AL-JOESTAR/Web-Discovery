import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/types";
import { imageUrl } from "@/lib/image";
import { formatDate, readingTime, cn } from "@/lib/utils";

export function ArticleCard({
  article,
  featured = false,
  variant = "default",
  compactMeta = false,
  priority = false,
  className,
}: {
  article: Article;
  featured?: boolean;
  variant?: "default" | "bare";
  compactMeta?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const published = article.published_at || article.created_at;
  const href = `/blog/${article.slug}`;
  const bare = variant === "bare" && !featured;
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-card border bg-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        bare
          ? "border-transparent hover:border-transparent"
          : "border-line hover:border-foreground",
        featured && "md:grid md:grid-cols-12",
        className
      )}
    >
      {article.cover_image ? (
        <div
          className={cn(
            "aspect-[4/3] w-full overflow-hidden border-b border-line bg-surface-container",
            featured &&
              "md:col-span-7 md:aspect-auto md:min-h-[320px] md:border-b-0 md:border-r"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl(article.cover_image, 1000, 750)}
            alt={article.title}
            width={1000}
            height={750}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        </div>
      ) : (
        <div
          className={cn(
            "article-fallback relative flex aspect-[4/3] w-full items-end overflow-hidden border-b border-line p-6",
            featured &&
              "md:col-span-7 md:aspect-auto md:min-h-[320px] md:border-b-0 md:border-r"
          )}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1 font-serif text-8xl leading-none text-foreground/[0.06]"
          >
            {article.title.charAt(0).toUpperCase()}
          </span>
          <span
            data-label={article.category?.name ?? "Fitzura Journal"}
            className="article-fallback-label relative text-label-sm uppercase tracking-[0.2em] text-muted"
          />
        </div>
      )}

      <div
        className={cn(
          "flex flex-1 flex-col p-5 md:p-6",
          featured && "md:col-span-5 md:justify-center"
        )}
      >
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs",
            compactMeta && "gap-x-1.5"
          )}
        >
          {article.category && (
            <span className="font-medium uppercase tracking-wide text-accent">
              {article.category.name}
            </span>
          )}
          {article.category && (
            <span aria-hidden="true" className="text-muted">
              •
            </span>
          )}
          <span className="text-muted">{formatDate(published)}</span>
          <span aria-hidden="true" className="text-muted">
            •
          </span>
          <span className="text-muted">
            {readingTime(article.content_html)} mnt
          </span>
        </div>

        <h3
          className={cn(
            "mt-2 font-serif font-bold tracking-tight text-foreground transition-colors group-hover:text-accent group-focus-visible:text-accent",
            featured
              ? "text-2xl leading-[1.4] sm:text-3xl"
              : "text-lg leading-[1.4]"
          )}
        >
          {article.title}
        </h3>

        {article.excerpt && (
          <p
            className={cn(
              "mt-2 line-clamp-2 text-sm leading-relaxed text-muted",
              !featured && "flex-1"
            )}
          >
            {article.excerpt}
          </p>
        )}

        {featured && (
          <span className="mt-6 inline-flex items-center gap-2 text-label-lg font-semibold text-accent">
            Baca selengkapnya
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden="true"
              className="transition-transform duration-200 motion-safe:group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </span>
        )}
      </div>
    </Link>
  );
}
