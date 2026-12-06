import type { Metadata } from "next";
import { getAffiliateProducts, getLandingContent, getSiteSettings } from "@/lib/db";
import { getSiteUrl } from "@/lib/config";
import { breadcrumbJsonLd, itemListJsonLd, jsonLdItems, pageJsonLd, productJsonLd } from "@/lib/seo";
import { ShopProducts } from "@/components/site/shop-products";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, landing] = await Promise.all([
    getSiteSettings(),
    getLandingContent(),
  ]);
  const site = settings?.site;
  const shop = landing.shop;
  const title = shop?.title ?? "Katalog";
  const description = shop?.description ?? site?.description;
  return {
    title,
    description,
    alternates: { canonical: `${getSiteUrl()}/katalog` },
    openGraph: { type: "website", url: `${getSiteUrl()}/katalog` },
  };
}

export default async function KatalogPage() {
  const [products, landing, settings] = await Promise.all([
    getAffiliateProducts(),
    getLandingContent(),
    getSiteSettings(),
  ]);
  const shop = landing.shop;
  const site = settings?.site;

  return (
    <>
      <div className="pb-16 sm:pb-24">
        <section className="container-wide border-b border-line pb-8 pt-10 sm:pb-10 sm:pt-14">
          <span aria-hidden="true" className="mb-4 block h-0.5 w-10 bg-accent" />
          <h1 className="max-w-2xl text-balance font-serif text-3xl font-bold tracking-tight text-foreground sm:text-display-md">
            {shop?.title ?? "Semua Produk"}
          </h1>
        </section>

        <section className="container-wide py-8 sm:py-10">
          <ShopProducts products={products} />
        </section>
      </div>
      {jsonLdItems([
        pageJsonLd(
          shop?.title ?? "Katalog",
          shop?.description ?? site?.description ?? "",
          "/katalog"
        ),
        breadcrumbJsonLd([
          { name: "Beranda", path: "/" },
          { name: "Katalog", path: "/katalog" },
        ]),
        ...(products.length > 0
          ? [itemListJsonLd(products.slice(0, 20).map(productJsonLd), "Katalog")]
          : []),
      ]).map((ld) => (
        <script
          key={ld.key}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ld.html }}
        />
      ))}
    </>
  );
}
