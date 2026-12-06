import Link from "next/link";
import { Shirt } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-20">
      <section className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-line bg-surface-container text-accent">
          <Shirt size={28} strokeWidth={1.5} aria-hidden="true" />
        </div>
        <p className="mt-8 text-label-sm uppercase tracking-[0.2em] text-accent">
          Galat 404
        </p>
        <h1 className="mt-3 text-balance font-serif text-3xl font-bold tracking-tight text-foreground sm:text-display-md">
          Potongan Ini Belum Ada di Lemari Kami
        </h1>
        <p className="mt-4 max-w-md text-pretty text-body-md text-muted">
          Halaman yang kamu cari mungkin sudah dipindahkan, berganti tautan,
          atau memang tidak pernah ada. Mari kembali ke beranda atau jelajahi
          kurasi pakaian harian kami.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary w-full sm:w-auto">
            Kembali ke Beranda
          </Link>
          <Link href="/katalog" className="btn-ghost w-full sm:w-auto">
            Jelajahi Katalog
          </Link>
        </div>
      </section>
    </div>
  );
}
