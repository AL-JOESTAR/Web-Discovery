import { MarketplaceBadge } from "@/components/marketplace-badge";
import { RatingInline } from "@/components/rating-inline";
import { imageUrl } from "@/lib/image";
import { getMarketplaceLabel } from "@/lib/marketplace";
import { formatPrice } from "@/lib/utils";
import type { AffiliateLink } from "@/lib/types";

export function ProductCard({ product }: { product: AffiliateLink }) {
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
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-serif text-2xl font-semibold text-muted sm:text-3xl">
              {product.nama.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
        {marketplace && (
          <MarketplaceBadge
            label={marketplace}
            className="left-2 top-2 sm:left-3 sm:top-3"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {product.kategori && (
          <span className="line-clamp-1 text-label-sm uppercase tracking-[0.15em] text-accent">
            {product.kategori}
          </span>
        )}
        <h3 className="mt-1.5 line-clamp-2 font-serif text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
          {product.nama}
        </h3>
        {hasRating && (
          <RatingInline
            rating={rating}
            reviewCount={product.rating_count}
            size={12}
            className="mt-2"
          />
        )}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
            {product.harga != null ? (
              <span className="truncate text-title-md font-semibold tabular-nums text-foreground">
                {formatPrice(product.harga)}
              </span>
            ) : (
              <span className="text-body-sm text-muted">Lihat Harga</span>
            )}
            <span className="shrink-0 text-label-lg text-accent">Beli &rarr;</span>
          </div>
        </div>
      </div>
    </a>
  );
}
