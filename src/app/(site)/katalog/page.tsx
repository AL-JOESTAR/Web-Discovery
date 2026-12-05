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
      <div className="container-wide py-8 sm:py-12">
        <h1 className="font-serif text-2xl font-bold tracking-tight sm:text-3xl">
          {shop?.title ?? "Semua Produk"}
        </h1>
        <ShopProducts products={products} />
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
