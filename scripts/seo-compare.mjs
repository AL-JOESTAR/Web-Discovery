import { readFile } from "node:fs/promises";

const baselinePath = process.argv[2] || "docs/seo-baseline.json";
const currentPath = process.argv[3] || "docs/seo-current.json";

const baseline = JSON.parse(await readFile(baselinePath, "utf8"));
const current = JSON.parse(await readFile(currentPath, "utf8"));

const identical = ["title", "description", "canonical", "robots", "og", "twitter", "jsonLdCount", "jsonLdHashes", "outline", "wordCount", "relLinks"];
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
      if (identical.includes(field)) {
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
