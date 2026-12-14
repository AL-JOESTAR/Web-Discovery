// Parser data produk Shopee dari JSON-LD dan meta — tanpa DOM, tanpa jaringan.
//
// Dipakai popup.js (hasil executeScript) dan bisa di-require() dari skrip uji
// node (extension/test-parse-product.mjs).
//
// Temuan diagnosis halaman nyata (Tahap 2):
// - SPA Shopee menumpuk beberapa blok JSON-LD Product dari halaman
//   sebelumnya → blok dipilih dengan mencocokkan productID (pola
//   i.<shopid>.<itemid>) atau url blok dengan URL tab. Tanpa kecocokan,
//   field JSON-LD tidak diisi sama sekali.
// - Rating/ulasan HANYA dari Product.aggregateRating langsung;
//   offers.seller.aggregateRating = rating TOKO, dilarang dipakai.
// - Harga: Offer.price ("45999.00") atau AggregateOffer.lowPrice (varian).
// - Tidak ada selektor DOM di jalur Kirim ke Admin.

(function (global) {
  "use strict";

  const MAX_NAMA = 200;
  const MAX_GAMBAR = 2048;

  /**
   * "45999.00" (gaya Offer) -> 45999; "Rp1.299.000" (gaya tampilan) ->
   * 1299000; "Rp100.000 - Rp150.000" -> 100000 (terendah). Selain itu null.
   */
  function parseHarga(raw) {
    if (raw == null) return null;
    let s = String(raw).trim();
    if (!s) return null;
    s = s.split(/[-\u2013\u2014]/)[0]; // rentang: ambil bagian pertama
    s = s.replace(/rp/gi, "").trim();
    const desimal = s.match(/^(\d+)\.\d{2}$/); // "45999.00"
    if (desimal) s = desimal[1];
    else s = s.replace(/[^\d]/g, "");
    if (!s) return null;
    const n = Number(s);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  /** "4,9" / "4.9" -> 4.9; minus, di luar 0-5, atau kosong -> null. */
  function parseRating(raw) {
    if (raw == null) return null;
    if (String(raw).includes("-")) return null;
    const s = String(raw).replace(/,/g, ".").replace(/[^\d.]/g, "");
    if (!s) return null;
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 && n <= 5 ? n : null;
  }

  /**
   * "56" -> 56; "1,1rb"/"2,9rb" -> 1100/2900; "10rb+" -> 10000;
   * "1,5jt" -> 1500000; "1.234" (tanpa akhiran) -> 1234. Bulat, >= 0.
   * Koma = desimal gaya ID; titik = pemisah ribuan bila diikuti 3 digit.
   */
  function parseUlasan(raw) {
    if (raw == null) return null;
    const s = String(raw).toLowerCase().replace(/\+/g, "").replace(/\s+/g, "");
    if (!s) return null;
    const m = s.match(/^([\d.,]+)(rb|jt|juta|k|m)?$/);
    if (!m) return null;
    const nstr = m[1]
      .replace(/\.(?=\d{3}(\D|$))/g, "")
      .replace(/,/g, ".");
    const n = Number(nstr);
    if (!Number.isFinite(n) || n < 0) return null;
    const suffix = m[2];
    let scaled = n;
    if (suffix === "rb" || suffix === "k") scaled = n * 1000;
    else if (suffix === "jt" || suffix === "juta" || suffix === "m") scaled = n * 1000000;
    return Math.round(scaled);
  }

  /** Rapikan nama: trim + rapatkan spasi, buang sufiks "| Shopee …", maks 200. */
  function parseNama(raw) {
    if (raw == null) return "";
    let s = String(raw).replace(/\s+/g, " ").trim();
    s = s.replace(/\s*[|\u2013\u2014]\s*Shopee\b.*$/i, "").trim();
    s = s.replace(/\s+-\s+Shopee\b.*$/i, "").trim();
    if (s.length > MAX_NAMA) s = s.slice(0, MAX_NAMA);
    return s;
  }

  /** Hanya http/https, maks 2048. "" bila tidak valid. */
  function parseGambar(raw) {
    if (raw == null) return "";
    const s = String(raw).trim();
    if (!s || s.length > MAX_GAMBAR) return "";
    if (!/^https?:\/\//i.test(s)) return "";
    return s;
  }

  /** URL tanpa query/hash/trailing slash — untuk perbandingan kecocokan. */
  function canonicalUrl(raw) {
    try {
      const u = new URL(String(raw));
      u.search = "";
      u.hash = "";
      return u.toString().replace(/\/+$/, "");
    } catch {
      return null;
    }
  }

  /**
   * itemid dari URL halaman: pola path `/i.<shopid>.<itemid>` lalu
   * cadangan `/product/<shopid>/<itemid>`. null bila tidak terbaca.
   */
  function itemIdFromUrl(raw) {
    try {
      const path = new URL(String(raw)).pathname;
      let m = path.match(/\/i\.(\d+)\.(\d+)(?:\/|$)/);
      if (m) return m[2];
      m = path.match(/\/product\/(\d+)\/(\d+)(?:\/|$)/);
      if (m) return m[2];
    } catch {
      /* bukan URL */
    }
    return null;
  }

  /** Kumpulkan SEMUA objek @type Product (array / @graph) urut dokumen. */
  function collectProductBlocks(jsonStrings) {
    const blocks = [];
    for (const raw of jsonStrings) {
      let data;
      try {
        data = JSON.parse(String(raw));
      } catch {
        continue; // JSON-LD rusak/terpotong: lewati tanpa error
      }
      (function push(v) {
        if (Array.isArray(v)) v.forEach(push);
        else if (v && typeof v === "object") {
          const t = v["@type"];
          const types = Array.isArray(t) ? t : [t];
          if (types.includes("Product")) blocks.push(v);
          if (v["@graph"]) push(v["@graph"]);
        }
      })(data);
    }
    return blocks;
  }

  /** Blok cocok bila productID mengandung itemid URL, atau url == URL tab. */
  function blockMatches(n, pageUrl, itemId) {
    if (itemId) {
      const pid = n.productID != null ? String(n.productID).trim() : "";
      if (pid && (pid === itemId || pid.endsWith("." + itemId))) return true;
    }
    if (n.url && pageUrl) {
      const a = canonicalUrl(n.url);
      const b = canonicalUrl(pageUrl);
      if (a && b && a === b) return true;
    }
    return false;
  }

  /**
   * Field dari blok Product yang COCOK dengan halaman aktif. Jika tidak ada
   * satu pun yang cocok: kembalikan {} (jangan isi dari produk lama).
   * Bila lebih dari satu cocok: pakai yang terakhir di dokumen.
   * Rating/ulasan hanya dari Product.aggregateRating langsung —
   * offers.seller.aggregateRating tidak pernah dibaca.
   */
  function extractFromLd(jsonStrings, pageUrl) {
    const out = {};
    if (!Array.isArray(jsonStrings)) return out;
    const itemId = pageUrl ? itemIdFromUrl(pageUrl) : null;
    const matched = collectProductBlocks(jsonStrings).filter((n) =>
      blockMatches(n, pageUrl, itemId)
    );
    if (matched.length === 0) return out;
    const n = matched[matched.length - 1];

    if (typeof n.name === "string") {
      const v = parseNama(n.name);
      if (v) out.nama = v;
    }
    if (!out.gambar) {
      const img = Array.isArray(n.image) ? n.image[0] : n.image;
      const v = parseGambar(typeof img === "string" ? img : img && img.url);
      if (v) out.gambar = v;
    }
    if (n.offers) {
      const offers = Array.isArray(n.offers) ? n.offers[0] : n.offers;
      const cur = offers && offers.priceCurrency
        ? String(offers.priceCurrency).toUpperCase()
        : "";
      if (!cur || cur === "IDR") {
        // Offer.price (produk tunggal) lalu AggregateOffer.lowPrice (varian).
        const rawPrice =
          offers && offers.price != null ? offers.price : offers && offers.lowPrice;
        const v = parseHarga(rawPrice);
        if (v != null) out.harga = v;
      }
    }
    // HANYA aggregateRating langsung di Product — bukan di offers.seller.
    if (n.aggregateRating) {
      const ar = n.aggregateRating;
      const rv = parseRating(ar.ratingValue);
      if (rv != null) out.rating = rv;
      const rc = parseUlasan(
        ar.reviewCount != null ? ar.reviewCount : ar.ratingCount
      );
      if (rc != null) out.ratingCount = rc;
    }
    return out;
  }

  /**
   * Field dari meta halaman saat ini. Gambar hanya bila og:url cocok dengan
   * URL tab. og:title dibersihkan dari awalan "Jual " dan akhiran
   * "| Shopee Indonesia". Harga butuh mata uang IDR/kosong.
   */
  function extractFromMeta(metas, pageUrl) {
    const out = {};
    if (!metas || typeof metas !== "object") return out;
    const get = (keys) => {
      for (const k of keys) {
        const v = metas[k];
        if (v != null && String(v).trim() !== "") return String(v);
      }
      return null;
    };

    const title = get(["og:title", "twitter:title"]);
    if (title) {
      const v = parseNama(title).replace(/^Jual\s+/i, "").trim();
      if (v) out.nama = v;
    }

    const ogUrl = get(["og:url"]);
    const urlMatch =
      !!ogUrl && !!pageUrl && canonicalUrl(ogUrl) === canonicalUrl(pageUrl);
    if (urlMatch) {
      const img = get(["og:image", "og:image:secure_url", "twitter:image"]);
      if (img) {
        const v = parseGambar(img);
        if (v) out.gambar = v;
      }
    }

    const cur = get(["product:price:currency"]);
    if (!cur || cur.toUpperCase() === "IDR") {
      const p = get(["product:price:amount", "og:price:amount"]);
      if (p) {
        const v = parseHarga(p);
        if (v != null) out.harga = v;
      }
    }
    return out;
  }

  const api = {
    MAX_NAMA,
    MAX_GAMBAR,
    parseHarga,
    parseRating,
    parseUlasan,
    parseNama,
    parseGambar,
    itemIdFromUrl,
    extractFromLd,
    extractFromMeta,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.ShopeeParse = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
