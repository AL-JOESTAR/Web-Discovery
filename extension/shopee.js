// Logika konversi link afiliasi Shopee — port dari src/lib/shopee.ts.
//
// Plain JavaScript tanpa build step: dipakai sebagai <script> biasa di popup
// / options, dan bisa di-require() dari skrip uji node (extension/test-shopee.mjs).
//
// Selisih yang DISENGAJA dengan shopee.ts (dilaporkan di README & laporan):
// - ID Affiliate datang sebagai argumen fungsi (dibaca popup dari
//   chrome.storage.local), bukan process.env.
// - Parameter pelacak ekstra ikut dibuang: mmp_pid, uls_trackid.
//   extraParams dan image_ids TIDAK dibuang (konteks varian/galeri produk).
// - Pesan error ID kosong menunjuk halaman Options, bukan .env.local.

(function (global) {
  "use strict";

  /** sub_id selalu tetap, bukan input pengguna. */
  const SHOPEE_SUB_ID = "web";
  const MAX_SUB_ID = 50;

  const WRAPPER_HOST = "s.shopee.co.id";
  /** Host yang sudah berupa link jangan dibungkus ulang (idempoten). */
  const PASSTHROUGH_HOSTS = new Set([WRAPPER_HOST, "shp.ee", "shope.ee"]);
  /** Satu-satunya domain produk yang boleh dibungkus. */
  const PRODUCT_HOSTS = new Set(["shopee.co.id", "www.shopee.co.id"]);

  // Kunci disimpan lowercase. Tiga pertama sama persis dengan shopee.ts;
  // dua terakhir adalah tambahan khusus extension (lihat header).
  const TRACKING_EXACT = new Set([
    "smtt",
    "did",
    "fe_ecom_shopee_bid",
    "mmp_pid",
    "uls_trackid",
  ]);

  /**
   * Buang parameter pelacak dari URL produk. `utm_*` ikut dibuang agar tidak
   * dobel dengan `utm_content` yang nanti ditambahkan Shopee dari sub_id.
   * Parameter yang tidak dikenal dipertahankan agar halaman produk tetap benar.
   */
  function stripTrackingParams(href) {
    let parsed;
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
  function sanitizeSubId(raw) {
    return String(raw)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, MAX_SUB_ID);
  }

  function hostnameOf(href) {
    try {
      return new URL(String(href).trim()).hostname.toLowerCase();
    } catch {
      return null;
    }
  }

  /** true bila URL adalah halaman produk di shopee.co.id (path tidak dicek). */
  function isShopeeProductUrl(rawUrl) {
    const host = hostnameOf(rawUrl);
    return host !== null && PRODUCT_HOSTS.has(host);
  }

  /**
   * Bentuk link afiliasi dari URL produk Shopee.
   *
   * - URL non-Shopee dan link yang sudah berupa `an_redir` / `shp.ee` /
   *   `shope.ee` dikembalikan apa adanya (tidak dibungkus ulang).
   * - ID kosong pada URL produk Shopee = gagal jelas, bukan link
   *   `affiliate_id=undefined` yang diam-diam tidak menghasilkan.
   */
  function makeShopeeAffiliateLink(rawUrl, affiliateId) {
    const trimmed = String(rawUrl == null ? "" : rawUrl).trim();
    const host = hostnameOf(trimmed);
    // Bukan URL valid: biarkan penanganan validasi di pemanggil.
    if (!host) return { ok: true, url: trimmed };
    if (PASSTHROUGH_HOSTS.has(host)) return { ok: true, url: trimmed };
    if (!PRODUCT_HOSTS.has(host)) return { ok: true, url: trimmed };

    const id = String(affiliateId == null ? "" : affiliateId).trim();
    if (!id) {
      return {
        ok: false,
        error:
          "Affiliate ID belum diisi. Buka halaman Pengaturan extension " +
          "untuk mengisi Affiliate ID Shopee.",
      };
    }

    const origin = stripTrackingParams(trimmed);
    const subId = sanitizeSubId(SHOPEE_SUB_ID);
    const url =
      `https://${WRAPPER_HOST}/an_redir` +
      `?origin_link=${encodeURIComponent(origin)}` +
      `&affiliate_id=${encodeURIComponent(id)}` +
      `&sub_id=${encodeURIComponent(subId)}`;
    return { ok: true, url };
  }

  /**
   * Normalisasi alamat admin untuk tombol "Kirim ke Admin": wajib http/https,
   * tanpa query/hash (akan merusak URL tujuan), slash di akhir dibuang.
   * Mengembalikan "" bila kosong atau tidak valid.
   */
  function normalizeAdminBase(raw) {
    const value = String(raw == null ? "" : raw).trim().replace(/\/+$/, "");
    if (!value) return "";
    try {
      const parsed = new URL(value);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
      if (!parsed.host || parsed.search || parsed.hash) return "";
    } catch {
      return "";
    }
    return value;
  }

  /**
   * URL tujuan tombol "Kirim ke Admin": prefill ?url= dengan URL BERSIH
   * (hasil pembersihan param pelacak) — bukan link afiliasi, karena server
   * yang mengonversi saat simpan. `fields` opsional: { nama, harga, rating,
   * rating_count, gambar } — hanya kunci yang bernilai non-kosong dikirim,
   * semua encodeURIComponent. Batas total 2000 karakter: gambar dibuang
   * dulu, lalu nama dipotong, supaya URL tetap muat. Mengembalikan "" bila
   * alamat admin kosong atau tidak valid.
   */
  function buildAdminPrefillUrl(adminBase, cleanUrl, fields) {
    const base = normalizeAdminBase(adminBase);
    if (!base) return "";
    const prefix =
      `${base}/admin/affiliate/baru?url=${encodeURIComponent(String(cleanUrl))}`;
    const ORDER = ["nama", "harga", "rating", "rating_count", "gambar"];
    let params = [];
    if (fields && typeof fields === "object") {
      for (const key of ORDER) {
        const v = fields[key];
        if (v != null && String(v) !== "") params.push([key, String(v)]);
      }
    }
    const build = () =>
      prefix + params.map(([k, v]) => `&${k}=${encodeURIComponent(v)}`).join("");
    let dest = build();
    if (dest.length > 2000) {
      params = params.filter(([k]) => k !== "gambar");
      dest = build();
    }
    while (dest.length > 2000) {
      const i = params.findIndex(([k]) => k === "nama");
      if (i === -1) break;
      const [k, v] = params[i];
      if (v.length <= 1) params.splice(i, 1);
      else params[i] = [k, v.slice(0, Math.max(1, Math.floor(v.length * 0.7)))];
      dest = build();
    }
    return dest;
  }

  const api = {
    SHOPEE_SUB_ID,
    stripTrackingParams,
    sanitizeSubId,
    isShopeeProductUrl,
    makeShopeeAffiliateLink,
    normalizeAdminBase,
    buildAdminPrefillUrl,
  };

  // Pola dual: browser (script klasik) maupun node (require).
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.ShopeeAffiliate = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
