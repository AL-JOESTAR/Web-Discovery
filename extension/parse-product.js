// Parser data produk Shopee dari JSON-LD dan meta — tanpa DOM, tanpa jaringan.
//
// Dipakai popup.js (hasil executeScript) dan bisa di-require() dari skrip uji
// node (extension/test-parse-product.mjs). Sumber urut: JSON-LD Product lalu
// meta og:*/product:price:*. Field yang gagal diparse TIDAK dimasukkan
// (dilewati, bukan ditebak). DOM = Tahap 2 setelah diagnosis halaman nyata.

(function (global) {
  "use strict";

  const MAX_NAMA = 200;
  const MAX_GAMBAR = 2048;

  /**
   * "Rp1.299.000" -> 1299000; "Rp100.000 - Rp150.000" -> 100000 (terendah);
   * selain itu null. Harga IDR selalu bilangan bulat — pecahan desimal
   * tidak diharapkan dari Shopee.
   */
  function parseHarga(raw) {
    if (raw == null) return null;
    let s = String(raw).trim();
    if (!s) return null;
    s = s.split(/[-\u2013\u2014]/)[0]; // rentang: ambil bagian pertama
    s = s.replace(/rp/gi, "").replace(/[^\d]/g, "");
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

  /**
   * Rapikan judul: buang sufiks "| Shopee …" / "- Shopee …" pada og:title,
   * normalisasi spasi, potong maks 200. "" bila kosong.
   */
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

  /**
   * Ambil field dari daftar string JSON-LD. Mencari objek @type Product
   * (termasuk dalam array / @graph). Harga diambil hanya bila priceCurrency
   * kosong atau IDR.
   */
  function extractFromLd(jsonStrings) {
    const out = {};
    if (!Array.isArray(jsonStrings)) return out;
    for (const raw of jsonStrings) {
      let data;
      try {
        data = JSON.parse(String(raw));
      } catch {
        continue;
      }
      const nodes = [];
      (function push(v) {
        if (Array.isArray(v)) v.forEach(push);
        else if (v && typeof v === "object") {
          nodes.push(v);
          if (v["@graph"]) push(v["@graph"]);
        }
      })(data);
      for (const n of nodes) {
        const t = n["@type"];
        const types = Array.isArray(t) ? t : [t];
        if (!types.includes("Product")) continue;
        if (!out.nama) {
          const v = parseNama(n.name);
          if (v) out.nama = v;
        }
        if (!out.gambar) {
          const img = Array.isArray(n.image) ? n.image[0] : n.image;
          const v = parseGambar(typeof img === "string" ? img : img && img.url);
          if (v) out.gambar = v;
        }
        if (out.harga == null && n.offers) {
          const offers = Array.isArray(n.offers) ? n.offers[0] : n.offers;
          const cur = offers && offers.priceCurrency
            ? String(offers.priceCurrency).toUpperCase()
            : "";
          if (!cur || cur === "IDR") {
            const rawPrice =
              offers && offers.price != null ? offers.price : offers && offers.lowPrice;
            const v = parseHarga(rawPrice);
            if (v != null) out.harga = v;
          }
        }
        if (n.aggregateRating) {
          const ar = n.aggregateRating;
          if (out.rating == null) {
            const v = parseRating(ar.ratingValue);
            if (v != null) out.rating = v;
          }
          if (out.ratingCount == null) {
            const v = parseUlasan(
              ar.reviewCount != null ? ar.reviewCount : ar.ratingCount
            );
            if (v != null) out.ratingCount = v;
          }
        }
      }
    }
    return out;
  }

  /** Ambil field dari record meta property->content. Harga butuh IDR/kosong. */
  function extractFromMeta(metas) {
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
      const v = parseNama(title);
      if (v) out.nama = v;
    }
    const img = get(["og:image", "og:image:secure_url", "twitter:image"]);
    if (img) {
      const v = parseGambar(img);
      if (v) out.gambar = v;
    }
    const cur = get(["product:price:currency"]);
    if (!cur || cur.toUpperCase() === "IDR") {
      const p = get(["product:price:amount", "og:price:amount"]);
      if (p) {
        const v = parseHarga(p);
        if (v != null) out.harga = v;
      }
    }
    const r = get(["product:rating"]);
    if (r) {
      const v = parseRating(r);
      if (v != null) out.rating = v;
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
    extractFromLd,
    extractFromMeta,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.ShopeeParse = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
