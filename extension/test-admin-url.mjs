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

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
