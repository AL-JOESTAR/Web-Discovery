// Uji pembentukan URL tujuan tombol "Kirim ke Admin" (v1).
//
// Jalankan dari root repo:
//   node extension/test-admin-url.mjs

import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(new URL(import.meta.url).pathname);
const ext = require(join(here, "shopee.js"));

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

const BASE = "https://admin.example.test";

console.log("== normalizeAdminBase ==");
check("valid https", ext.normalizeAdminBase("https://admin.example.test"), "https://admin.example.test");
check("valid http localhost", ext.normalizeAdminBase("http://localhost:3000"), "http://localhost:3000");
check("slash akhir dibuang", ext.normalizeAdminBase("https://admin.example.test///"), "https://admin.example.test");
check("spasi sekitar dibuang", ext.normalizeAdminBase("  http://localhost:3000  "), "http://localhost:3000");
check("kosong -> \"\"", ext.normalizeAdminBase(""), "");
check("hanya spasi -> \"\"", ext.normalizeAdminBase("   "), "");
check("tanpa skema -> \"\"", ext.normalizeAdminBase("admin.example.test"), "");
check("ftp -> \"\"", ext.normalizeAdminBase("ftp://admin.example.test"), "");
check("javascript: -> \"\"", ext.normalizeAdminBase("javascript:alert(1)"), "");
check("query -> \"\"", ext.normalizeAdminBase("https://a.test?x=1"), "");
check("hash -> \"\"", ext.normalizeAdminBase("https://a.test#f"), "");
check("host kosong -> \"\"", ext.normalizeAdminBase("https://"), "");

console.log("== buildAdminPrefillUrl ==");
{
  const clean =
    "https://shopee.co.id/product/1/2?extraParams=abc&image_ids=1,2&sp_atk=keep";
  const dest = ext.buildAdminPrefillUrl(BASE, clean);
  const u = new URL(dest);
  const decoded = u.searchParams.get("url");
  check("prefix path benar", u.origin + u.pathname, BASE + "/admin/affiliate/baru");
  check("?url= ter-encode utuh lalu decode identik", decoded, clean);
  check("kunci hanya url", [...u.searchParams.keys()], ["url"]);
}
{
  const weird =
    "https://shopee.co.id/product/1/2?a=1&b=x y&c=%25%20&d=#+&e=&&f=üñî";
  const decoded = new URL(ext.buildAdminPrefillUrl(BASE, weird)).searchParams.get("url");
  check("karakter aneh (spasi, %, #, &, non-ASCII) identik setelah decode", decoded, weird);
}
{
  const dest = ext.buildAdminPrefillUrl("https://admin.example.test///", "https://shopee.co.id/product/1/2");
  check("alamat admin slash akhir tetap benar", dest,
    "https://admin.example.test/admin/affiliate/baru?url=https%3A%2F%2Fshopee.co.id%2Fproduct%2F1%2F2");
}
check("alamat admin kosong -> \"\"", ext.buildAdminPrefillUrl("", "https://shopee.co.id/product/1/2"), "");
check("alamat admin tidak valid -> \"\"", ext.buildAdminPrefillUrl("admin.example.test", "https://shopee.co.id/x"), "");
check("alamat admin ftp -> \"\"", ext.buildAdminPrefillUrl("ftp://a.test", "https://shopee.co.id/x"), "");

console.log("== buildAdminPrefillUrl + fields (v2) ==");
{
  const fields = {
    nama: "Kaos Oversize & Kemeja #1",
    harga: "1299000",
    rating: "4.9",
    rating_count: "1100",
    gambar: "https://cdn.example.test/img.jpg?v=1&w=800",
  };
  const dest = ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/product/1/2", fields);
  const u = new URL(dest);
  const g = (k) => u.searchParams.get(k);
  check("semua field terbaca terkirim & decode identik", [g("nama"), g("harga"), g("rating"), g("rating_count"), g("gambar")],
    ["Kaos Oversize & Kemeja #1", "1299000", "4.9", "1100", "https://cdn.example.test/img.jpg?v=1&w=800"]);
  check("url tetap utuh", g("url"), "https://shopee.co.id/product/1/2");
}
{
  const weird = "Spasi  ganda\ttab \"kutip\" <tag> & ampersand #hash ?tanya";
  const dest = ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/product/1/2", { nama: weird, harga: "1000" });
  const g = new URL(dest).searchParams;
  check("karakter aneh di nama identik setelah decode", g.get("nama"), weird);
  check("harga menyertai nama", g.get("harga"), "1000");
}
{
  const fields = { nama: "N", harga: "1000", rating: "4.5", rating_count: "10", gambar: "https://cdn.example.test/" + "p".repeat(1900) };
  const dest = ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/p/1/2", fields);
  const g = new URL(dest).searchParams;
  check("URL panjang: gambar dibuang dulu, field lain tetap", [dest.length <= 2000, g.get("gambar"), g.get("nama"), g.get("harga")],
    [true, null, "N", "1000"]);
}
{
  const fields = { nama: "x".repeat(2500), harga: "500" };
  const dest = ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/p/1/2", fields);
  check("nama sangat panjang dipotong agar total <= 2000", dest.length <= 2000, true);
  check("nama hasil potong tetap terbaca", new URL(dest).searchParams.get("nama") !== null, true);
}
check("fields kosong = bentuk v1 (tanpa param ekstra)",
  ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/p/1/2", {}),
  BASE + "/admin/affiliate/baru?url=" + encodeURIComponent("https://shopee.co.id/p/1/2"));
check("fields null = bentuk v1",
  ext.buildAdminPrefillUrl(BASE, "https://shopee.co.id/p/1/2", null),
  BASE + "/admin/affiliate/baru?url=" + encodeURIComponent("https://shopee.co.id/p/1/2"));

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
