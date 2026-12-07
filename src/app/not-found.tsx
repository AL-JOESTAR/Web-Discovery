import Link from "next/link";
import { Home, Shirt, ShoppingBag } from "lucide-react";

export default function NotFound() {
  return (
    <div className="border-b border-line px-6 py-16 sm:py-24">
      <section className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-surface-container text-accent">
          <Shirt size={28} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <p className="mt-7 text-label-sm uppercase tracking-[0.2em] text-accent">
          Galat 404
        </p>
        <h1 className="mt-3 max-w-xl text-balance font-serif text-4xl font-bold tracking-tight text-foreground sm:text-display-lg">
          Potongan Ini Belum Ada di Lemari Kami
        </h1>
        <p className="mt-4 max-w-xl text-pretty text-body-md text-muted sm:text-body-lg">
          Halaman yang kamu cari mungkin sudah dipindahkan, berganti tautan,
          atau memang tidak pernah ada. Mari kembali ke beranda atau jelajahi
          kurasi pakaian harian kami.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary w-full sm:w-auto">
            <Home size={16} strokeWidth={1.75} aria-hidden="true" />
            Kembali ke Beranda
          </Link>
          <Link href="/katalog" className="btn-ghost w-full sm:w-auto">
            <ShoppingBag size={16} strokeWidth={1.75} aria-hidden="true" />
            Jelajahi Katalog
          </Link>
        </div>
      </section>
    </div>
  );
}
