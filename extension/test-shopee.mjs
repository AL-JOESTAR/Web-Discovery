// Uji logika extension/shopee.js dan perbandingannya dengan src/lib/shopee.ts.
//
// Jalankan dari root repo:
//   node --experimental-strip-types extension/test-shopee.mjs
//
// Kasus uji identik dengan uji server (test-shopee sebelumnya di /tmp) plus
// kasus khusus extension: URL hasil klik afiliasi (mmp_pid, uls_trackid),
// extraParams/image_ids, dan ID kosong/berspasi.

import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(new URL(import.meta.url).pathname);

// Port extension (CommonJS klasik) vs modul server (TypeScript).
const ext = require(join(here, "shopee.js"));
const serverPath = pathToFileURL(join(here, "..", "src", "lib", "shopee.ts")).href;
const server = await import(serverPath);

const ID = "TEST123";
const WRAP = (origin, id = ID, sub = "web") =>
  `https://s.shopee.co.id/an_redir?origin_link=${encodeURIComponent(origin)}` +
  `&affiliate_id=${encodeURIComponent(id)}&sub_id=${encodeURIComponent(sub)}`;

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
// 1. Uji unit extension/shopee.js (perilaku yang diharapkan)
// ---------------------------------------------------------------------------
console.log("== extension/shopee.js: makeShopeeAffiliateLink ==");
{
  const r = ext.makeShopeeAffiliateLink("https://shopee.co.id/product/123/456", ID);
  check("URL produk Shopee dibungkus", r, { ok: true, url: WRAP("https://shopee.co.id/product/123/456") });
}
{
  const r = ext.makeShopeeAffiliateLink("http://www.shopee.co.id/item/99", ID);
  check("www + http dinaikkan https lalu dibungkus", r, {
    ok: true,
    url: WRAP("https://www.shopee.co.id/item/99"),
  });
}
{
  const url =
    "https://shopee.co.id/product/1/2?sp_atk=abc&utm_source=copy&share_link=true" +
    "&share_channel=copy_link&smtt=1&did=xyz&fe_ecom_shopee_bid=9";
  const r = ext.makeShopeeAffiliateLink(url, ID);
  const origin = new URL(r.url).searchParams.get("origin_link");
  check("param pelacak produk dibuang, sp_atk bertahan", origin,
    "https://shopee.co.id/product/1/2?sp_atk=abc");
}
{
  // URL hasil klik afiliasi Shopee (diamati dari curl: mmp_pid + uls_trackid).
  // mmp_pid/uls_trackid/utm_* harus dibuang; extraParams/image_ids TETAP ada.
  const url =
    "https://shopee.co.id/product/1/2?mmp_pid=copy_link&uls_trackid=abc123" +
    "&utm_source=copy_link&utm_content=x&extraParams=abc&image_ids=1,2&sp_atk=keep";
  const r = ext.makeShopeeAffiliateLink(url, ID);
  const p = new URL(new URL(r.url).searchParams.get("origin_link")).searchParams;
  check(
    "klik afiliasi: mmp_pid/uls_trackid/utm_* dibuang",
    [p.get("mmp_pid"), p.get("uls_trackid"), p.get("utm_source"), p.get("utm_content")],
    [null, null, null, null]
  );
  check(
    "klik afiliasi: extraParams/image_ids/sp_atk TETAP ada",
    [p.get("extraParams"), p.get("image_ids"), p.get("sp_atk")],
    ["abc", "1,2", "keep"]
  );
}
{
  const r = ext.makeShopeeAffiliateLink(
    "https://shopee.co.id/product/1/2?extraParams=abc&image_ids=1,2&sp_atk=k", ID);
  const origin = new URL(r.url).searchParams.get("origin_link");
  check("extraParams + image_ids TETAP dipertahankan", origin,
    "https://shopee.co.id/product/1/2?extraParams=abc&image_ids=1,2&sp_atk=k");
}
{
  const already = WRAP("https://shopee.co.id/product/1/2");
  const r = ext.makeShopeeAffiliateLink(already, ID);
  check("idempoten: an_redir tidak dibungkus ulang", r, { ok: true, url: already });
}
{
  const short = "https://shp.ee/abcdefgh";
  check("short link shp.ee dibiarkan", ext.makeShopeeAffiliateLink(short, ID), { ok: true, url: short });
}
{
  const short = "https://shope.ee/xyz";
  check("shope.ee dibiarkan", ext.makeShopeeAffiliateLink(short, ID), { ok: true, url: short });
}
{
  const other = "https://tokopedia.com/product/1";
  check("domain non-Shopee disimpan apa adanya", ext.makeShopeeAffiliateLink(other, ID), {
    ok: true,
    url: other,
  });
}
{
  check("string non-URL lolos ke validasi pemanggil", ext.makeShopeeAffiliateLink("bukan-url", ID), {
    ok: true,
    url: "bukan-url",
  });
}
{
  const r = ext.makeShopeeAffiliateLink("https://shopee.co.id/product/1/2", "");
  check("ID kosong -> tolak (bukan affiliate_id=undefined)", r.ok, false);
  const r2 = ext.makeShopeeAffiliateLink("https://shopee.co.id/product/1/2", "   ");
  check("ID berspasi -> tolak", r2.ok, false);
  const r3 = ext.makeShopeeAffiliateLink("https://tokopedia.com/x", "");
  check("ID kosong + non-Shopee tetap lolos", r3, { ok: true, url: "https://tokopedia.com/x" });
  const r4 = ext.makeShopeeAffiliateLink("https://shopee.co.id/product/1/2", "  " + ID + "  ");
  check("ID berspasi di sekitar -> trim lalu dipakai", r4.url.includes(`affiliate_id=${ID}`), true);
}

console.log("== extension/shopee.js: isShopeeProductUrl ==");
check("shopee.co.id produk = true", ext.isShopeeProductUrl("https://shopee.co.id/product/1/2"), true);
check("www.shopee.co.id = true", ext.isShopeeProductUrl("https://www.shopee.co.id/item/9"), true);
check("s.shopee.co.id (bukan halaman produk) = false", ext.isShopeeProductUrl("https://s.shopee.co.id/x"), false);
check("shp.ee = false", ext.isShopeeProductUrl("https://shp.ee/x"), false);
check("tokopedia = false", ext.isShopeeProductUrl("https://tokopedia.com/x"), false);
check("bukan URL = false", ext.isShopeeProductUrl("halaman"), false);

console.log("== extension/shopee.js: sanitizeSubId ==");
check("sub_id default 'web'", ext.sanitizeSubId(ext.SHOPEE_SUB_ID), "web");
check("spasi & karakter aneh dibersihkan", ext.sanitizeSubId("Hello World! /<>"), "hello-world");
check("dipotong maks 50", ext.sanitizeSubId("a".repeat(80)).length, 50);
check("strip di awal/akhir dibuang", ext.sanitizeSubId("--x--"), "x");

// ---------------------------------------------------------------------------
// 2. Perbandingan extension vs src/lib/shopee.ts pada input yang sama
// ---------------------------------------------------------------------------
console.log("== perbandingan extension vs src/lib/shopee.ts ==");

// Input yang memicu SELISIH SENGAJA: extension membuang mmp_pid/uls_trackid,
// src/lib/shopee.ts membiarkannya.
const EXTRA_PARAM_RE = /[?&](mmp_pid|uls_trackid)=/i;

const compareCases = [
  ["URL produk normal", "https://shopee.co.id/product/123/456"],
  ["www + http", "http://www.shopee.co.id/item/99"],
  ["param pelacak produk", "https://shopee.co.id/product/1/2?sp_atk=abc&utm_source=copy&share_link=true&smtt=1&did=xyz&fe_ecom_shopee_bid=9"],
  ["URL klik afiliasi (mmp_pid, uls_trackid vs extraParams/image_ids)", "https://shopee.co.id/product/1/2?mmp_pid=copy_link&uls_trackid=abc123&utm_source=copy_link&extraParams=abc&image_ids=1,2&sp_atk=keep"],
  ["extraParams + image_ids", "https://shopee.co.id/product/1/2?extraParams=abc&image_ids=1,2"],
  ["sudah an_redir", WRAP("https://shopee.co.id/product/1/2")],
  ["short link shp.ee", "https://shp.ee/abcdefgh"],
  ["short link shope.ee", "https://shope.ee/xyz"],
  ["domain non-Shopee", "https://tokopedia.com/product/1"],
  ["bukan URL valid", "bukan-url"],
];

let diffs = [];
for (const [name, url] of compareCases) {
  process.env.SHOPEE_AFFILIATE_ID = ID;
  const s = server.makeShopeeAffiliateLink(url);
  const e = ext.makeShopeeAffiliateLink(url, ID);

  if (EXTRA_PARAM_RE.test(url)) {
    // Selisih yang diharapkan: extension membuang parameter ekstra.
    const expectedDiff = s.ok && e.ok && s.url !== e.url;
    if (expectedDiff) {
      diffs.push({ name, server: s.url, extension: e.url });
      console.log(`  EXPECTED-DIFF  ${name} (extension membuang parameter ekstra — lihat laporan)`);
    } else {
      fail++;
      console.log(`  FAIL  ${name}: seharusnya berbeda, tapi identik/sama-sama gagal`);
    }
    continue;
  }

  const sameOk = s.ok === e.ok;
  const sameUrl = !s.ok || s.url === e.url;
  if (sameOk && sameUrl) {
    pass++;
    console.log(`  PASS  ${name} (identik)`);
  } else {
    fail++;
    console.log(`  FAIL  ${name}\n        server:   ${JSON.stringify(s)}\n        extension: ${JSON.stringify(e)}`);
  }
}

// ID kosong: keduanya harus menolak (pesan error boleh beda — memang beda sumber).
{
  process.env.SHOPEE_AFFILIATE_ID = "";
  const s = server.makeShopeeAffiliateLink("https://shopee.co.id/product/1/2");
  const e = ext.makeShopeeAffiliateLink("https://shopee.co.id/product/1/2", "");
  if (s.ok === false && e.ok === false) {
    pass++;
    console.log("  PASS  ID kosong: keduanya menolak (pesan error berbeda — lihat laporan)");
    diffs.push({ name: "pesan error ID kosong", server: s.error, extension: e.error });
  } else {
    fail++;
    console.log(`  FAIL  ID kosong: server=${JSON.stringify(s)} extension=${JSON.stringify(e)}`);
  }
  process.env.SHOPEE_AFFILIATE_ID = ID;
}

// sanitizeSubId harus identik.
for (const sample of ["web", "Hello World! /<>", "a".repeat(80), "--x--"]) {
  const same = server.sanitizeSubId(sample) === ext.sanitizeSubId(sample);
  if (same) {
    pass++;
    console.log(`  PASS  sanitizeSubId(${JSON.stringify(sample.slice(0, 20))}…) identik`);
  } else {
    fail++;
    console.log(`  FAIL  sanitizeSubId(${sample}): server=${server.sanitizeSubId(sample)} ext=${ext.sanitizeSubId(sample)}`);
  }
}

// ---------------------------------------------------------------------------
console.log(`\n${pass} pass, ${fail} fail`);
if (diffs.length) {
  console.log("\nSelisih terhadap src/lib/shopee.ts:");
  for (const d of diffs) console.log(`  - ${d.name}`);
}
process.exit(fail === 0 ? 0 : 1);
