import type { ReactNode } from "react";
import Link from "next/link";
import { getCategories, getPublishedPages, getSiteSettings } from "@/lib/db";

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  facebook: "Facebook",
  twitter: "X",
};

const SOCIAL_ICONS: Record<string, ReactNode> = {
  instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  tiktok: <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />,
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3z" />
    </>
  ),
  facebook: (
    <path d="M15 4h-2a4 4 0 0 0-4 4v3H6v4h3v5h4v-5h3l1-4h-4V8a1 1 0 0 1 1-1h2z" />
  ),
  twitter: <path d="M5 4l14 16M19 4L5 20" />,
};

export async function Footer() {
  const [settings, categories, pages] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getPublishedPages(),
  ]);
  const site = settings?.site;
  const name = site?.name ?? "Fashion";
  const socials = site?.socials ?? {};
  const socialEntries = (
    [
      ["instagram", socials.instagram],
      ["tiktok", socials.tiktok],
      ["youtube", socials.youtube],
      ["facebook", socials.facebook],
      ["twitter", socials.twitter],
    ] as const
  ).filter(([, url]) => Boolean(url));

  return (
    <footer className="border-t border-line bg-background">
      <div className="container-wide grid gap-10 py-12 md:grid-cols-12 md:gap-12 md:py-16">
        <div className="flex flex-col gap-4 md:col-span-5">
          <Link
            href="/"
            className="inline-flex min-h-tap items-center self-start font-serif text-headline-md text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {name}
          </Link>
          <p className="max-w-prose text-body-sm text-muted text-pretty">
            {site?.description ??
              "Inspirasi dan panduan fashion terbaru untuk gaya hidup harianmu."}
          </p>
          {socialEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {socialEntries.map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${SOCIAL_LABELS[key]} ${name}`}
                  className="inline-flex h-tap w-tap items-center justify-center rounded-control border border-line bg-surface text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    {SOCIAL_ICONS[key]}
                  </svg>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-6 md:contents">
          <div className="md:col-span-4">
            <p className="text-label-sm uppercase tracking-[0.2em] text-muted">
              Kategori
            </p>
            <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2 md:grid-cols-2">
              {categories.slice(0, 6).map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/kategori/${category.slug}`}
                    className="inline-flex min-h-tap items-center text-body-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-label-sm uppercase tracking-[0.2em] text-muted">
              Halaman
            </p>
            <ul className="mt-2 flex flex-col">
              <li>
                <Link
                  href="/blog"
                  className="inline-flex min-h-tap items-center text-body-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Semua Artikel
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog"
                  className="inline-flex min-h-tap items-center text-body-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Katalog
                </Link>
              </li>
              {pages.map((page) => (
                <li key={page.id}>
                  <Link
                    href={`/${page.slug}`}
                    className="inline-flex min-h-tap items-center text-body-sm text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-wide flex flex-col items-start justify-between gap-2 py-5 text-label-md text-muted sm:flex-row sm:items-center">
          <p>© 2026 {name}. Semua hak dilindungi.</p>
          <p>Situs ini memuat tautan afiliasi.</p>
        </div>
      </div>
    </footer>
  );
}
