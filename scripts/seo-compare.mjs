import { readFile } from "node:fs/promises";

const baselinePath = process.argv[2] || "docs/seo-baseline.json";
const currentPath = process.argv[3] || "docs/seo-current.json";

const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
const current = JSON.parse(await readFile(currentPath, "utf8"));

// Tahap 2: halaman listing boleh menambah teks dekoratif, jadi jumlah kata
// tidak lagi strict di sana. Artikel tetap strict.
const identical = ["title", "description", "canonical", "robots", "og", "twitter", "jsonLdCount", "jsonLdHashes", "relLinks"];
const isArticle = (path) => path.startsWith("/blog/");
let failed = false;

for (const path of baseline.paths) {
  const before = baseline.pages[path];
  const after = current.pages?.[path];
  if (!after) {
    console.log(`FAIL ${path} — halaman tidak tertangkap`);
    failed = true;
    continue;
  }

  const diffs = [];
  for (const field of identical) {
    if (JSON.stringify(before[field]) !== JSON.stringify(after[field])) {
      diffs.push(field);
    }
  }
  if (isArticle(path) && before.wordCount !== after.wordCount) {
    diffs.push(`wordCount ${before.wordCount} -> ${after.wordCount}`);
  }
  if (isArticle(path) && JSON.stringify(before.outline) !== JSON.stringify(after.outline)) {
    diffs.push("outline");
  }
  if (!isArticle(path)) {
    // Halaman listing boleh menambah heading dekoratif, tetapi heading lama
    // tidak boleh hilang atau berubah urutan.
    let cursor = 0;
    const missing = [];
    for (const heading of before.outline) {
      while (cursor < after.outline.length && after.outline[cursor] !== heading) cursor++;
      if (cursor === after.outline.length) {
        missing.push(heading);
        break;
      }
      cursor++;
    }
    if (missing.length) diffs.push(`outline missing ${missing[0]}`);
  }
  if (!isArticle(path) && before.wordCount !== after.wordCount) {
    console.log(`  info words ${before.wordCount} -> ${after.wordCount}`);
  }
  if (after.internalLinks < before.internalLinks) {
    diffs.push(`internalLinks ${before.internalLinks} -> ${after.internalLinks}`);
  }
  if (after.h1Count !== 1) {
    diffs.push(`h1Count ${after.h1Count}`);
  }

  if (diffs.length) {
    failed = true;
    console.log(`FAIL ${path}`);
    for (const field of diffs) {
      console.log(`  - ${field}`);
      if (identical.includes(field) || field === "outline") {
        console.log(`    before: ${JSON.stringify(before[field])}`);
        console.log(`    after : ${JSON.stringify(after[field])}`);
      }
    }
  } else {
    console.log(`PASS ${path}`);
  }

  if (before.imageCount !== after.imageCount) {
    console.log(`  info images ${before.imageCount} -> ${after.imageCount}`);
  }
}

if (failed) {
  console.log("SEO COMPARE: FAIL");
  process.exit(1);
}
console.log("SEO COMPARE: PASS");
