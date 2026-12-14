// Uji extension/parse-product.js (parser murni, tanpa Chrome).
// Fixture meniru hasil Diagnosis halaman nyata (Tahap 2): SPA Shopee
// menumpuk blok JSON-LD produk lama, rating toko di offers.seller.
//
// Jalankan dari root repo:
//   node extension/test-parse-product.mjs

import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(new URL(import.meta.url).pathname);
const p = require(join(here, "parse-product.js"));

let pass = 0;
let fail = 0;
function check(name, actual, expected) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    pass++;
    console.log(`  PASS  ${name}`);
  } else {
    fail++;
    console.log(`  FAIL  ${name}\n        expected: ${e}\n        actual:   ${a}`);
  }
}

// ---------------------------------------------------------------------------
console.log("== parseHarga ==");
check("45999.00 (gaya Offer)", p.parseHarga("45999.00"), 45999);
check("Rp1.299.000", p.parseHarga("Rp1.299.000"), 1299000);
check("Rp100.000 - Rp150.000 (terendah)", p.parseHarga("Rp100.000 - Rp150.000"), 100000);
check("angka polos", p.parseHarga("149000"), 149000);
check("IDR 1299000", p.parseHarga("IDR 1299000"), 1299000);
check("0 -> null", p.parseHarga("0"), null);
check("abc -> null", p.parseHarga("abc"), null);
check("kosong -> null", p.parseHarga("  "), null);
check("null -> null", p.parseHarga(null), null);

console.log("== parseRating ==");
check("4,9", p.parseRating("4,9"), 4.9);
check("4.9", p.parseRating("4.9"), 4.9);
check("0", p.parseRating("0"), 0);
check("5", p.parseRating("5"), 5);
check("9 di luar rentang -> null", p.parseRating("9"), null);
check("-1 -> null", p.parseRating("-1"), null);
check("abc -> null", p.parseRating("abc"), null);
check("kosong -> null", p.parseRating(""), null);

console.log("== parseUlasan ==");
check("56", p.parseUlasan("56"), 56);
check("1,1rb", p.parseUlasan("1,1rb"), 1100);
check("2,9rb", p.parseUlasan("2,9rb"), 2900);
check("10rb+", p.parseUlasan("10rb+"), 10000);
check("30676", p.parseUlasan("30676"), 30676);
check("1.234 (pemisah ribuan)", p.parseUlasan("1.234"), 1234);
check("2.9rb (titik desimal)", p.parseUlasan("2.9rb"), 2900);
check("1,5jt", p.parseUlasan("1,5jt"), 1500000);
check("0", p.parseUlasan("0"), 0);
check("abc -> null", p.parseUlasan("abc"), null);
check("null -> null", p.parseUlasan(null), null);

console.log("== parseNama ==");
check("trim + rapat spasi", p.parseNama("  Celana   Cargo\t Hitam  "), "Celana Cargo Hitam");
check("sufiks | Shopee dibuang", p.parseNama("Kaos Oversize | Shopee Indonesia"), "Kaos Oversize");
check("sufiks - Shopee dibuang", p.parseNama("Kaos Oversize - Shopee"), "Kaos Oversize");
check("potong maks 200", p.parseNama("x".repeat(300)).length, 200);
check("kosong -> \"\"", p.parseNama("   "), "");

console.log("== parseGambar ==");
check("https valid", p.parseGambar("https://cdn.example.test/a.jpg"), "https://cdn.example.test/a.jpg");
check("javascript: -> \"\"", p.parseGambar("javascript:alert(1)"), "");
check("terlalu panjang -> \"\"", p.parseGambar("https://a.test/" + "x".repeat(2100)), "");
check("null -> \"\"", p.parseGambar(null), "");

console.log("== itemIdFromUrl ==");
check("pola i.<shopid>.<itemid>", p.itemIdFromUrl("https://shopee.co.id/product/i.91234567.98765432101"), "98765432101");
check("pola product/<shop>/<item>", p.itemIdFromUrl("https://www.shopee.co.id/product/91234567/98765432101"), "98765432101");
check("bukan produk -> null", p.itemIdFromUrl("https://shopee.co.id/search?q=x"), null);
check("rusak -> null", p.itemIdFromUrl("not a url"), null);

// ---------------------------------------------------------------------------
// Fixture NYATA dari diagnosis Chrome (dipendekkan, struktur dipertahankan).
// ---------------------------------------------------------------------------
console.log("== extractFromLd: fixture diagnosis ==");
{
  // 1) Halaman Notebook: dua blok Product menumpuk (Sepatu lama + Notebook).
  const ld = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      productID: "i.555.999888777",
      name: "Sepatu Sneakers Retro",
      image: "https://down-id.img.susercontent.com/file/id-555-old-shoes",
      offers: { "@type": "Offer", price: "199000.00", priceCurrency: "IDR" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: "5", reviewCount: "1" },
    }),
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      productID: "i.91234567.98765432101",
      name: "  Buku Notebook A5 Kertas HVS  ",
      image: "https://down-id.img.susercontent.com/file/id-91234567-x7k2p-ab12",
      offers: {
        "@type": "Offer",
        price: "45999.00",
        priceCurrency: "IDR",
        seller: {
          "@type": "Person",
          aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", reviewCount: "999" },
        },
      },
    }),
  ];
  const r = p.extractFromLd(ld, "https://shopee.co.id/product/91234567/98765432101");
  check("1 Notebook dipilih (bukan Sepatu basi)", r.nama, "Buku Notebook A5 Kertas HVS");
  check("1 harga 45999 (bukan 199000)", r.harga, 45999);
  check("1 gambar Notebook", r.gambar, "https://down-id.img.susercontent.com/file/id-91234567-x7k2p-ab12");
  check("1 rating toko TIDAK dipakai", [r.rating, r.ratingCount], [undefined, undefined]);
}
{
  // 2) Halaman Batik: AggregateOffer lowPrice + rating produk vs rating toko.
  const ld = [
    JSON.stringify({
      "@type": "Product",
      productID: "i.777.111222333",
      name: "Kemeja Basi Lama",
      offers: { price: "10000.00", priceCurrency: "IDR" },
    }),
    JSON.stringify({
      "@type": "Product",
      productID: "i.888.9876543210",
      name: " Samudera - Kemeja Batik Pria Lengan Panjang Baju Batik Pria Lengan Panjang Motif Keratonan Kode 001 ",
      image: "https://down-id.img.susercontent.com/file/id-888-batik",
      offers: {
        "@type": "AggregateOffer",
        lowPrice: "42050",
        highPrice: "65000",
        priceCurrency: "IDR",
        seller: {
          "@type": "Person",
          aggregateRating: { ratingValue: "4.67", reviewCount: "70029" },
        },
      },
      aggregateRating: { ratingValue: "4.7", ratingCount: "30676" },
    }),
  ];
  const r = p.extractFromLd(ld, "https://shopee.co.id/product/888/9876543210");
  check("2 nama tertrim", r.nama,
    "Samudera - Kemeja Batik Pria Lengan Panjang Baju Batik Pria Lengan Panjang Motif Keratonan Kode 001");
  check("2 harga lowPrice varian", r.harga, 42050);
  check("2 rating PRODUK (bukan toko)", [r.rating, r.ratingCount], [4.7, 30676]);
}
{
  // 3) Halaman Celana Dalam: blok Batik basi di depan, blok benar sesudahnya.
  const ld = [
    JSON.stringify({
      "@type": "Product",
      productID: "i.888.9876543210",
      name: "Samudera - Kemeja Batik Pria",
      offers: { lowPrice: "42050", priceCurrency: "IDR" },
    }),
    JSON.stringify({
      "@type": "Product",
      productID: "i.555.9876543211",
      name: "Celana Dalam Pria Katun 2 Pack",
      image: "https://down-id.img.susercontent.com/file/id-555-underwear",
      offers: { price: "6100.00", priceCurrency: "IDR" },
    }),
  ];
  const r = p.extractFromLd(ld, "https://shopee.co.id/product/555/9876543211");
  check("3 Celana Dalam dipilih (bukan Batik basi)", r.nama, "Celana Dalam Pria Katun 2 Pack");
  check("3 harga 6100", r.harga, 6100);
}
{
  // 4) Tidak ada blok yang cocok dengan URL tab -> semua field kosong.
  const ld = [
    JSON.stringify({ "@type": "Product", productID: "i.1.1", name: "A", offers: { price: "1" } }),
    JSON.stringify({ "@type": "Product", productID: "i.2.2", name: "B", offers: { price: "2" } }),
  ];
  check("4 tanpa kecocokan -> {}", p.extractFromLd(ld, "https://shopee.co.id/product/3/3"), {});
}
{
  // 5) JSON-LD rusak/terpotong -> tidak melempar error, field kosong.
  const broken = ["{ broken json", '"terpotong', JSON.stringify({ "@type": "Product" })];
  let result;
  let threw = false;
  try {
    result = p.extractFromLd(broken, "https://shopee.co.id/product/1/2");
  } catch (e) {
    threw = true;
  }
  check("5 rusak tidak melempar", threw, false);
  check("5 Product tanpa kecocokan -> {}", result, {});
}
{
  // Kecocokan lewat url blok (tanpa productID), query dibuang.
  const ld = [
    JSON.stringify({
      "@type": "Product",
      url: "https://shopee.co.id/product/1/2?utm_source=x",
      name: "Cocok Lewat URL",
      offers: { price: "5000.00" },
    }),
  ];
  check("url blok cocok tanpa query", p.extractFromLd(ld, "https://shopee.co.id/product/1/2"),
    { nama: "Cocok Lewat URL", gambar: undefined, harga: 5000 });
}
{
  // Dua blok sama-sama cocok -> pakai yang TERAKHIR di dokumen.
  const ld = [
    JSON.stringify({ "@type": "Product", productID: "i.1.2", name: "Pertama", offers: { price: "1000.00" } }),
    JSON.stringify({ "@type": "Product", productID: "i.1.2", name: "Terakhir", offers: { price: "2000.00" } }),
  ];
  const r = p.extractFromLd(ld, "https://shopee.co.id/product/1/2");
  check("blok terakhir menang", [r.nama, r.harga], ["Terakhir", 2000]);
}
check("bukan Product diabaikan",
  p.extractFromLd([JSON.stringify({ "@type": "WebSite", name: "S" })], "https://shopee.co.id/product/1/2"), {});

console.log("== extractFromMeta ==");
{
  const page = "https://shopee.co.id/product/888/9876543210";
  const meta = {
    "og:title": "Jual Samudera - Kemeja Batik | Shopee Indonesia",
    "og:url": "https://shopee.co.id/product/888/9876543210?utm=x",
    "og:image": "https://down-id.img.susercontent.com/file/id-888-og",
    "product:price:amount": "42050.00",
    "product:price:currency": "IDR",
  };
  check("og:title bersih (Jual + sufiks)", p.extractFromMeta(meta, page).nama, "Samudera - Kemeja Batik");
  check("gambar bila og:url cocok", p.extractFromMeta(meta, page).gambar,
    "https://down-id.img.susercontent.com/file/id-888-og");
  check("harga meta IDR", p.extractFromMeta(meta, page).harga, 42050);
}
{
  const meta = {
    "og:url": "https://shopee.co.id/product/999/000",
    "og:image": "https://down-id.img.susercontent.com/file/id-lain",
    "og:title": "Produk Lain | Shopee Indonesia",
  };
  check("og:url beda -> gambar TIDAK diisi",
    p.extractFromMeta(meta, "https://shopee.co.id/product/1/2").gambar, undefined);
}
{
  check("og:url tanpa query/hash dibandingkan canonical",
    p.extractFromMeta({ "og:url": "https://shopee.co.id/product/1/2/", "og:image": "https://c.test/x.jpg" },
      "https://shopee.co.id/product/1/2").gambar, "https://c.test/x.jpg");
}
check("currency USD -> harga dilewati",
  p.extractFromMeta({ "product:price:amount": "99", "product:price:currency": "USD" }, "https://shopee.co.id/product/1/2"), {});
check("meta kosong", p.extractFromMeta({}, "https://shopee.co.id/product/1/2"), {});
check("null", p.extractFromMeta(null, "https://shopee.co.id/product/1/2"), {});

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
