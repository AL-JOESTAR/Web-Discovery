import Link from "next/link";
import { imageUrl } from "@/lib/image";

export function Hero({
  name,
  title,
  subtitle,
  ctaText,
  ctaLink,
  image,
}: {
  name: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  image: string | null;
}) {
  const primaryHref = ctaLink || "/blog";
  const secondary =
    primaryHref === "/katalog"
      ? { href: "/blog", label: "Baca Jurnal" }
      : { href: "/katalog", label: "Jelajahi Katalog" };

  return (
    <section>
      <div className="container-wide grid items-start gap-8 py-8 sm:py-10 lg:grid-cols-12 lg:gap-12 lg:py-12">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
            {name}
          </p>
          <h1 className="max-w-[15ch] font-serif text-display-lg-mobile text-foreground text-balance md:text-display-lg">
            {title}
          </h1>
          <p className="max-w-[34rem] text-body-md text-muted text-pretty sm:text-body-lg">
            {subtitle}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href={primaryHref}
              className="btn-primary w-full sm:w-auto"
            >
              {ctaText || "Jelajahi Artikel"}
            </Link>
            <Link
              href={secondary.href}
              className="btn-ghost w-full sm:w-auto"
            >
              {secondary.label}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="aspect-[4/5] w-full overflow-hidden rounded-panel border border-line bg-surface-container">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl(image, 1000, 1250)}
                alt=""
                width={1000}
                height={1250}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-serif text-4xl text-muted">
                {name}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container-wide flex justify-center pb-2 sm:pb-3">
        <a
          href="#artikel-terkini"
          aria-label="Gulir ke bawah ke artikel terkini"
          className="inline-flex h-tap w-tap items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </div>
    </section>
  );
}
