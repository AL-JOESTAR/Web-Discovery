import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPageBySlug } from "@/lib/db";
import { breadcrumbJsonLd, jsonLdItems, pageJsonLd } from "@/lib/seo";
import { getSiteUrl, hasPublicEnv } from "@/lib/config";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  if (!hasPublicEnv) return [{ slug: "__placeholder__" }];
  const { publicClient } = await import("@/lib/supabase/public");
  const { data } = await publicClient()
    .from("pages")
    .select("slug")
    .eq("published", true);
  if (!data?.length) return [{ slug: "__placeholder__" }];
  return data.map((item: { slug: string }) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") return { title: "Halaman" };
  const page = await getPageBySlug(slug);
  if (!page) return { title: "Halaman Tidak Ditemukan" };
  return {
    title: page.seo_title || page.title,
    description: page.seo_description || undefined,
    alternates: { canonical: `${getSiteUrl()}/${page.slug}` },
    openGraph: { type: "website", url: `${getSiteUrl()}/${page.slug}` },
  };
}

export default async function CustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "__placeholder__") notFound();

  const page = await getPageBySlug(slug);
  if (!page) notFound();

  return (
    <div className="pb-16 sm:pb-24">
      <article className="container-page max-w-[42rem] pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb">
          <ol className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md text-muted">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-tap items-center transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="inline-flex min-h-tap items-center text-foreground"
            >
              {page.title}
            </li>
          </ol>
        </nav>

        <header className="border-b border-line pb-6">
          <h1 className="text-balance font-serif text-4xl font-bold tracking-tight text-foreground sm:text-display-md">
            {page.title}
          </h1>
          <p className="mt-3 text-label-md text-muted">
            Terakhir diperbarui: {formatDate(page.updated_at)}
          </p>
        </header>

        <div
          className="tiptap-content mt-8 max-w-none"
          dangerouslySetInnerHTML={{ __html: page.content_html || "" }}
        />

        <aside className="mt-14 flex flex-col gap-5 rounded-panel border border-line bg-surface-container-low p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-serif text-headline-sm text-foreground">
              Siap melihat kurasi pilihan redaksi?
            </p>
            <p className="mt-1 text-body-sm text-muted">
              Jelajahi potongan unik sehari-hari di katalog terkurasi kami.
            </p>
          </div>
          <Link href="/katalog" className="btn-primary shrink-0">
            Buka Katalog
          </Link>
        </aside>
      </article>

      {jsonLdItems([
        pageJsonLd(page.title, page.seo_description || "", `/${page.slug}`),
        breadcrumbJsonLd([
          { name: "Beranda", path: "/" },
          { name: page.title, path: `/${page.slug}` },
        ]),
      ]).map((ld) => (
        <script
          key={ld.key}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: ld.html }}
        />
      ))}
    </div>
  );
}
