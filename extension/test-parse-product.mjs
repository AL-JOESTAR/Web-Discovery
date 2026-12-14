// Uji extension/parse-product.js (parser murni, tanpa Chrome).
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

console.log("== parseHarga ==");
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
check("1.234 (pemisah ribuan)", p.parseUlasan("1.234"), 1234);
check("2.9rb (titik desimal)", p.parseUlasan("2.9rb"), 2900);
check("1,5jt", p.parseUlasan("1,5jt"), 1500000);
check("0", p.parseUlasan("0"), 0);
check("abc -> null", p.parseUlasan("abc"), null);
check("null -> null", p.parseUlasan(null), null);

console.log("== parseNama ==");
check("trim + spasi", p.parseNama("  Celana Cargo   Hitam  "), "Celana Cargo Hitam");
check("sufiks | Shopee dibuang", p.parseNama("Kaos Oversize | Shopee Indonesia"), "Kaos Oversize");
check("sufiks - Shopee dibuang", p.parseNama("Kaos Oversize - Shopee"), "Kaos Oversize");
check("potong maks 200", p.parseNama("x".repeat(300)).length, 200);
check("kosong -> \"\"", p.parseNama("   "), "");

console.log("== parseGambar ==");
check("https valid", p.parseGambar("https://cdn.example.test/a.jpg"), "https://cdn.example.test/a.jpg");
check("javascript: -> \"\"", p.parseGambar("javascript:alert(1)"), "");
check("terlalu panjang -> \"\"", p.parseGambar("https://a.test/" + "x".repeat(2100)), "");
check("null -> \"\"", p.parseGambar(null), "");

console.log("== extractFromLd ==");
{
  const ld = [
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Celana Cargo Hitam",
      image: ["https://cdn.example.test/1.jpg", "https://cdn.example.test/2.jpg"],
      offers: { "@type": "Offer", price: "1299000", priceCurrency: "IDR" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: "4,9", reviewCount: "1,1rb" },
    }),
  ];
  check("Product lengkap", p.extractFromLd(ld), {
    nama: "Celana Cargo Hitam",
    gambar: "https://cdn.example.test/1.jpg",
    harga: 1299000,
    rating: 4.9,
    ratingCount: 1100,
  });
}
{
  const ld = [JSON.stringify([{ "@type": "Product", name: "A", offers: { price: "100000", priceCurrency: "USD" } }])];
  check("priceCurrency USD -> harga dilewati", p.extractFromLd(ld), { nama: "A" });
}
{
  const ld = [JSON.stringify({ "@graph": [{ "@type": "WebSite" }, { "@type": "Product", name: "B", offers: { lowPrice: "50000" } }] })];
  check("@graph lowPrice", p.extractFromLd(ld), { nama: "B", harga: 50000 });
}
check("string rusak diabaikan", p.extractFromLd(["{not json"]), {});
check("bukan Product diabaikan", p.extractFromLd([JSON.stringify({ "@type": "WebSite", name: "S" })]), {});

console.log("== extractFromMeta ==");
{
  const meta = {
    "og:title": "Kaos Oversize | Shopee Indonesia",
    "og:image": "https://cdn.example.test/og.jpg",
    "product:price:amount": "99000",
    "product:price:currency": "IDR",
  };
  check("meta lengkap", p.extractFromMeta(meta), {
    nama: "Kaos Oversize",
    gambar: "https://cdn.example.test/og.jpg",
    harga: 99000,
  });
}
check("currency USD -> harga dilewati",
  p.extractFromMeta({ "product:price:amount": "99", "product:price:currency": "USD" }), {});
check("meta kosong", p.extractFromMeta({}), {});
check("null", p.extractFromMeta(null), {});

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
