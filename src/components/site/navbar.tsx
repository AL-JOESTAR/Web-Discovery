import Link from "next/link";
import { Menu } from "lucide-react";
import { getSiteSettings } from "@/lib/db";

const NAV_LINKS = [
  { href: "/blog", label: "Blog" },
  { href: "/kategori", label: "Kategori" },
  { href: "/katalog", label: "Katalog" },
];

export async function Navbar() {
  const settings = await getSiteSettings();
  const site = settings?.site;
  const name = site?.name ?? "Fashion";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="container-wide flex h-nav items-center justify-between gap-4">
        <Link href="/" className="group inline-flex min-h-tap items-center">
          {site?.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.logo_url}
              alt={name}
              width={160}
              height={40}
              loading="eager"
              decoding="async"
              className="h-auto max-h-9 w-auto max-w-[9rem] object-contain"
            />
          ) : (
            <span className="font-serif text-headline-sm text-foreground transition-colors group-hover:text-accent">
              {name}
            </span>
          )}
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-tap items-center rounded-control text-label-lg text-foreground transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {link.label}
            </Link>
          ))}
          <Link href="/katalog" className="btn-shop">
            Belanja Sekarang
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/katalog"
            className="btn-shop px-4 py-2 text-label-md"
          >
            Belanja
          </Link>
          <details className="group relative">
            <summary
              aria-label="Buka menu navigasi"
              className="inline-flex h-tap w-tap cursor-pointer list-none items-center justify-center rounded-control border border-line bg-surface text-foreground transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface [&::-webkit-details-marker]:hidden"
            >
              <Menu
                className="h-5 w-5 transition-transform group-open:rotate-90"
                aria-hidden="true"
              />
            </summary>
            <nav
              aria-label="Navigasi seluler"
              className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-64 rounded-card border border-line bg-surface p-2"
            >
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-tap w-full items-center rounded-control px-3 text-body-md text-foreground transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
