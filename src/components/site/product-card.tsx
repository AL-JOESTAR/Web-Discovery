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
    <a
      href={product.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container">
        {product.gambar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl(product.gambar, 600, 750)}
            alt={product.nama}
            width={600}
            height={750}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-serif text-2xl font-semibold text-muted sm:text-3xl">
              {product.nama.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          {marketplace ? (
            <MarketplaceBadge label={marketplace} variant="plain" />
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
        <h3 className="mt-2.5 line-clamp-2 text-title-md font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
          {product.nama}
        </h3>
        <p className="mt-2 text-body-lg font-semibold tabular-nums text-foreground">
          {product.harga != null ? (
            formatPrice(product.harga)
          ) : (
            <span className="text-body-sm font-normal text-muted">
              Lihat Harga
            </span>
          )}
        </p>
        <span className="mt-auto pt-4">
          <span className="btn-primary w-full px-3 py-2 text-label-md">
            Lihat di {marketplace ?? "Toko"}
            <ArrowUpRight
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="ml-1.5"
            />
          </span>
        </span>
      </div>
    </a>
  );
}
