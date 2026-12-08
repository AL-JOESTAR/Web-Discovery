import { ArrowUpRight } from "lucide-react";
import { MarketplaceBadge } from "@/components/marketplace-badge";
import { RatingInline } from "@/components/rating-inline";
import { imageUrl } from "@/lib/image";
import { getMarketplaceLabel } from "@/lib/marketplace";
import { formatPrice } from "@/lib/utils";
import type { AffiliateLink } from "@/lib/types";

export function ProductCard({
  product,
  compact = false,
}: {
  product: AffiliateLink;
  compact?: boolean;
}) {
  const marketplace = getMarketplaceLabel(product.marketplace, product.url);
  const rating = product.rating != null ? Number(product.rating) : null;
  const hasRating = rating != null && !Number.isNaN(rating) && rating > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-foreground">
      <div className="relative aspect-[4/5] w-full overflow-hidden border-b border-line bg-surface-container p-3">
        {product.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl(product.gambar, 600, 750)}
            alt={product.nama}
            width={600}
            height={750}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-serif text-2xl font-semibold text-muted sm:text-3xl">
              {product.nama.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          {marketplace ? (
            <MarketplaceBadge label={marketplace} variant="chip" />
          ) : (
            <span />
          )}
          {hasRating && (
            <RatingInline
              rating={rating}
              reviewCount={product.rating_count}
              size={12}
              compact={compact}
            />
          )}
        </div>
        <h3 className="mt-3 line-clamp-2 text-title-md font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
          {product.nama}
        </h3>
        <p className="mt-2 text-body-lg font-bold tabular-nums text-foreground">
          {product.harga != null ? (
            formatPrice(product.harga)
          ) : (
            <span className="text-body-sm font-normal text-muted">
              Lihat Harga
            </span>
          )}
        </p>
        <div className="mt-auto pt-5">
          <a
            href={product.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary w-full px-3 py-2 text-label-md"
          >
            Lihat di {marketplace ?? "Toko"}
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="ml-1.5"
            />
          </a>
        </div>
      </div>
    </article>
  );
}
