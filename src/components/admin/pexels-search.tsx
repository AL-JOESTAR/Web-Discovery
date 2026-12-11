"use client";
import { useState, useTransition } from "react";
import {
  searchPexels,
  downloadPexelsImage,
  type PexelsSearchImage,
} from "@/app/admin/actions";
import { Icon } from "@/components/admin/icons";

export function PexelsSearch({
  onSelect,
}: {
  onSelect: (url: string, alt: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [images, setImages] = useState<PexelsSearchImage[]>([]);
  const [error, setError] = useState("");
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [isSearching, startSearch] = useTransition();

  function handleSearch() {
    const q = query.trim();
    if (!q) return;
    setError("");
    startSearch(async () => {
      const res = await searchPexels(q);
      if (res.ok) {
        setImages(res.images);
        if (res.images.length === 0) setError("Tidak ada gambar ditemukan.");
      } else {
        setError(res.error);
        setImages([]);
      }
    });
  }

  async function handleSelect(img: PexelsSearchImage) {
    if (loadingId !== null) return;
    setError("");
    setLoadingId(img.id);
    try {
      const res = await downloadPexelsImage(img.full);
      if (res.ok) {
        onSelect(res.url, img.alt);
      } else {
        setError(res.error);
      }
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <div className="mt-2 space-y-3">
      <div className="flex gap-2">
        <input
          className="admin-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Cari gambar di Pexels..."
        />
        <button
          type="button"
          onClick={handleSearch}
          disabled={!query.trim() || isSearching}
          className="admin-btn-ghost shrink-0 gap-1.5 !px-4 text-xs disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="search" className="h-4 w-4" />
          {isSearching ? "Mencari..." : "Cari"}
        </button>
      </div>

      {error && <p className="text-xs text-admin-error">{error}</p>}

      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => handleSelect(img)}
              disabled={loadingId !== null}
              className="group relative aspect-square overflow-hidden rounded-lg border border-admin-outline-variant transition-all duration-150 hover:border-admin-accent hover:ring-2 hover:ring-admin-accent/30 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.thumbnail}
                alt={img.alt || `Pexels: ${img.photographer}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              {loadingId === img.id && (
                <div className="absolute inset-0 flex items-center justify-center bg-admin-on-surface/60">
                  <span className="text-[10px] font-semibold text-white">
                    Mengunduh...
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-admin-on-surface/80 to-transparent p-1.5 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                <p className="truncate text-[9px] text-white">
                  {img.photographer}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
      <p className="text-[10px] leading-relaxed text-admin-on-surface-variant">
        Foto oleh Pexels — bisa dipakai bebas sesuai lisensi Pexels. Klik salah
        satu gambar untuk menyimpannya ke galeri situs.
      </p>
    </div>
  );
}