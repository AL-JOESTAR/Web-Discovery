"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DeleteButton } from "@/components/admin/delete-button";
import { MarketplaceBadge } from "@/components/marketplace-badge";
import { RatingInline } from "@/components/rating-inline";
import { formatPrice } from "@/lib/utils";
import { getMarketplaceLabel, isMarketplace } from "@/lib/marketplace";
import { Icon } from "@/components/admin/icons";
import type { AffiliateLink } from "@/lib/types";

const ICON_BTN =
  "inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-admin-outline-variant bg-admin-surface-card text-admin-on-surface transition-colors duration-150 hover:bg-admin-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent";

export function AffiliateTable({
  links,
  kategoriOptions,
}: {
  links: AffiliateLink[];
  kategoriOptions: string[];
}) {
  const [kategori, setKategori] = useState("");

  const filtered = useMemo(() => {
    const k = kategori.trim().toLowerCase();
    if (!k) return links;
    return links.filter(
      (l) => (l.kategori ?? "").trim().toLowerCase() === k
    );
  }, [links, kategori]);

  return (
    <div className="admin-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-admin-outline-variant p-4">
        <select
          className="admin-select max-w-xs"
          value={kategori}
          onChange={(e) => setKategori(e.target.value)}
          aria-label="Filter kategori"
        >
          <option value="">Semua Kategori</option>
          {kategoriOptions.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <span className="text-xs font-medium tabular-nums text-admin-on-surface-variant">
          {filtered.length} link ditampilkan
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="p-10 text-center text-sm text-admin-on-surface-variant">
          Tidak ada link afiliasi pada filter ini.
        </p>
      ) : (
        <>
          {/* Desktop: tabel */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
                <thead className="bg-admin-surface-low border-b border-admin-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Gambar
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Nama
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-right text-xs font-medium text-admin-on-surface"
                    >
                      Harga (Rp)
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Kategori
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Marketplace
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      URL
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-admin-on-surface"
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-outline-variant">
                  {filtered.map((link) => {
                    const marketplaceLabel = getMarketplaceLabel(
                      link.marketplace,
                      link.url
                    );
                    const marketplaceIsAuto =
                      marketplaceLabel != null &&
                      !isMarketplace((link.marketplace ?? "").trim());

                    return (
                      <tr
                        key={link.id}
                        className="transition-colors duration-150 hover:bg-admin-surface-low"
                      >
                        <td className="px-4 py-3">
                          {link.gambar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={link.gambar}
                              alt={link.nama}
                              className="h-12 w-12 rounded border border-admin-outline-variant object-cover"
                            />
                          ) : (
                            <span className="flex h-12 w-12 items-center justify-center rounded bg-admin-surface-low text-sm font-semibold text-admin-on-surface-variant">
                              {link.nama.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <div className="text-sm font-semibold text-admin-on-surface">
                            {link.nama}
                          </div>
                          {link.rating != null && link.rating > 0 && (
                            <RatingInline
                              rating={Number(link.rating)}
                              reviewCount={link.rating_count}
                              size={12}
                              className="mt-1"
                            />
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right text-sm tabular-nums text-admin-on-surface">
                          {formatPrice(link.harga) || (
                            <span className="text-admin-on-surface-variant">
                              —
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-sm text-admin-on-surface">
                          {link.kategori || "—"}
                        </td>
                        <td className="px-3 py-3">
                          {marketplaceLabel ? (
                            <span className="flex flex-wrap items-center gap-1.5">
                              <MarketplaceBadge
                                label={marketplaceLabel}
                                variant="chip"
                              />
                              {marketplaceIsAuto && (
                                <span
                                  className="text-[10px] font-medium uppercase tracking-wide text-admin-on-surface-variant"
                                  title="Deteksi dari URL, belum dipilih manual"
                                >
                                  auto
                                </span>
                              )}
                            </span>
                          ) : (
                            <span className="text-admin-on-surface-variant">
                              —
                            </span>
                          )}
                        </td>
                        <td className="max-w-44 px-3 py-3">
                          <a
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block truncate text-[13px] leading-[18px] text-admin-on-surface-variant hover:text-admin-accent"
                            title={link.url}
                          >
                            {link.url}
                          </a>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Buka tautan di tab baru"
                              className={ICON_BTN}
                            >
                              <Icon name="external" className="h-5 w-5" />
                            </a>
                            <Link
                              href={`/admin/affiliate/${link.id}`}
                              className="admin-btn-xs"
                            >
                              Edit
                            </Link>
                            <DeleteButton id={link.id} kind="affiliate" />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </div>

          {/* Mobile: daftar kartu */}
          <div className="flex flex-col gap-3 p-3 md:hidden">
            {filtered.map((link) => {
              const marketplaceLabel = getMarketplaceLabel(
                link.marketplace,
                link.url
              );
              return (
                <article
                  key={link.id}
                  className="flex flex-col gap-3 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-3"
                >
                  <div className="flex items-start gap-3">
                    {link.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={link.gambar}
                        alt={link.nama}
                        className="h-16 w-16 shrink-0 rounded border border-admin-outline-variant object-cover"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded bg-admin-surface-low text-lg font-semibold text-admin-on-surface-variant">
                        {link.nama.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        {marketplaceLabel && (
                          <MarketplaceBadge
                            label={marketplaceLabel}
                            variant="chip"
                          />
                        )}
                        <span className="text-xs font-medium tabular-nums text-admin-on-surface">
                          {formatPrice(link.harga) || "—"}
                        </span>
                      </div>
                      <h2 className="text-sm font-semibold text-admin-on-surface">
                        {link.nama}
                      </h2>
                      <p className="truncate text-[13px] leading-[18px] text-admin-on-surface-variant">
                        {[link.kategori, link.url].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-admin-outline-variant pt-3">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-btn-xs"
                    >
                      <Icon name="external" className="h-4 w-4" />
                      Buka
                    </a>
                    <Link
                      href={`/admin/affiliate/${link.id}`}
                      className="admin-btn-xs"
                    >
                      Edit
                    </Link>
                    <DeleteButton id={link.id} kind="affiliate" />
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
