// Pembentuk link afiliasi Shopee (server only).
//
// Server-only by convention: modul ini membaca process.env.SHOPEE_AFFILIATE_ID
// yang TANPA prefix NEXT_PUBLIC_, sehingga nilainya tidak pernah masuk bundle
// client. Paket `server-only` tidak terpasang di repo ini dan menambah
// dependency dilarang — jangan impor modul ini dari komponen "use client";
// panggil hanya dari server action.

export type ShopeeLinkResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

/** sub_id selalu tetap, bukan input admin (lihat Langkah 3.4). */
export const SHOPEE_SUB_ID = "web";
const MAX_SUB_ID = 50;

const WRAPPER_HOST = "s.shopee.co.id";
/** Host yang sudah berupa link jangan dibungkus ulang (idempoten). */
const PASSTHROUGH_HOSTS = new Set([WRAPPER_HOST, "shp.ee", "shope.ee"]);
/** Satu-satunya domain produk yang boleh dibungkus. */
const PRODUCT_HOSTS = new Set(["shopee.co.id", "www.shopee.co.id"]);

const TRACKING_EXACT = new Set(["smtt", "did", "fe_ecom_shopee_bid"]);

/**
 * Buang parameter pelacak dari URL produk. `utm_*` ikut dibuang agar tidak
 * dobel dengan `utm_content` yang nanti ditambahkan Shopee dari sub_id.
 * Parameter yang tidak dikenal dipertahankan agar halaman produk tetap benar.
 */
function stripTrackingParams(href: string): string {
  let parsed: URL;
  try {
    parsed = new URL(href);
  } catch {
    return href;
  }
  for (const key of [...parsed.searchParams.keys()]) {
    const k = key.toLowerCase();
    if (k.startsWith("utm_") || k.startsWith("share_") || TRACKING_EXACT.has(k)) {
      parsed.searchParams.delete(key);
    }
  }
  // http:// ikut dinaikkan ke https — tujuan akhirnya sama.
  parsed.protocol = "https:";
  return parsed.toString();
}

/** sub_id: huruf kecil, angka, strip, underscore; maks 50 karakter. */
export function sanitizeSubId(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SUB_ID);
}

function hostnameOf(href: string): string | null {
  try {
    return new URL(href.trim()).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Bentuk link afiliasi dari URL produk Shopee.
 *
 * - URL non-Shopee dan link yang sudah berupa `an_redir` / `shp.ee` /
 *   `shope.ee` dikembalikan apa adanya (tidak dibungkus ulang).
 * - `SHOPEE_AFFILIATE_ID` kosong pada URL produk Shopee = gagal jelas,
 *   bukan link `affiliate_id=undefined` yang diam-diam tidak menghasilkan.
 */
export function makeShopeeAffiliateLink(rawUrl: string): ShopeeLinkResult {
  const trimmed = rawUrl.trim();
  const host = hostnameOf(trimmed);
  // Bukan URL valid: biarkan penanganan validasi di pemanggil (actions.ts).
  if (!host) return { ok: true, url: trimmed };

  if (PASSTHROUGH_HOSTS.has(host)) return { ok: true, url: trimmed };
  if (!PRODUCT_HOSTS.has(host)) return { ok: true, url: trimmed };

  const affiliateId = process.env.SHOPEE_AFFILIATE_ID?.trim();
  if (!affiliateId) {
    return {
      ok: false,
      error:
        "SHOPEE_AFFILIATE_ID belum diisi. Isi Affiliate ID Shopee di .env.local " +
        "(dan variabel environment di hosting) sebelum menyimpan produk Shopee.",
    };
  }

  const origin = stripTrackingParams(trimmed);
  const subId = sanitizeSubId(SHOPEE_SUB_ID);
  const url =
    `https://${WRAPPER_HOST}/an_redir` +
    `?origin_link=${encodeURIComponent(origin)}` +
    `&affiliate_id=${encodeURIComponent(affiliateId)}` +
    `&sub_id=${encodeURIComponent(subId)}`;
  return { ok: true, url };
}

/**
 * Pulihkan URL produk asli dari link tersimpan. Untuk link non-Shopee atau
 * yang bukan `an_redir`, nilai dikembalikan apa adanya — aman dipanggil pada
 * setiap baris `affiliate_links` tanpa pemeriksaan tambahan.
 */
export function extractOriginalShopeeUrl(storedUrl: string): string {
  const trimmed = storedUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return trimmed;
  }
  if (parsed.hostname.toLowerCase() !== WRAPPER_HOST) return trimmed;
  if (!parsed.pathname.startsWith("/an_redir")) return trimmed;

  const origin = parsed.searchParams.get("origin_link");
  if (!origin) return trimmed;
  try {
    const restored = new URL(origin);
    if (restored.protocol === "http:" || restored.protocol === "https:") {
      return restored.toString();
    }
  } catch {
    // origin_link rusak — pakai nilai tersimpan apa adanya.
  }
  return trimmed;
}
