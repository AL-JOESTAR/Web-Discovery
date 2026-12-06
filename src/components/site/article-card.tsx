import Link from "next/link";
import type { Article } from "@/lib/types";
import { imageUrl } from "@/lib/image";
import { formatDate, readingTime, cn } from "@/lib/utils";

export function ArticleCard({
  article,
  featured = false,
  className,
}: {
  article: Article;
  featured?: boolean;
  className?: string;
}) {
  const href = `/blog/${article.slug}`;
  return (
    <Link
      href={href}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        featured && "md:grid md:grid-cols-12",
        className
      )}
    >
      {article.cover_image ? (
        <div
          className={cn(
            "aspect-[4/3] w-full overflow-hidden bg-surface-container",
            featured && "md:col-span-7"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl(article.cover_image, 1000, 750)}
            alt={article.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      ) : (
        <div
          className={cn(
            "flex aspect-[4/3] w-full items-center justify-center bg-surface-container",
            featured && "md:col-span-7"
          )}
        >
          <span className="font-serif text-2xl font-semibold text-muted">
            {article.title.charAt(0).toUpperCase()}
          </span>
        </div>
      )}

      <div
        className={cn(
          "flex flex-1 flex-col p-5",
          featured && "md:col-span-5 md:justify-center md:p-8"
        )}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-label-md text-muted">
          {article.category && (
            <span className="inline-flex items-center rounded-full border border-line bg-surface-container px-2.5 py-1 text-label-md text-foreground">
              {article.category.name}
            </span>
          )}
          <span
            aria-hidden="true"
            className={article.category ? undefined : "sr-only"}
          >
            •
          </span>
          <span>{formatDate(article.published_at || article.created_at)}</span>
          <span aria-hidden="true">•</span>
          <span>{readingTime(article.content_html)} mnt</span>
        </div>

        <h3
          className={cn(
            "mt-3 font-serif font-semibold text-foreground text-balance transition-colors group-hover:text-accent",
            featured
              ? "text-headline-sm sm:text-headline-md"
              : "text-lg sm:text-headline-sm"
          )}
        >
          {article.title}
        </h3>

        {article.excerpt && (
          <p
            className={cn(
              "mt-2 text-muted",
              featured
                ? "line-clamp-3 text-body-md"
                : "line-clamp-2 flex-1 text-body-sm"
            )}
          >
            {article.excerpt}
          </p>
        )}
      </div>
    </Link>
  );
}
