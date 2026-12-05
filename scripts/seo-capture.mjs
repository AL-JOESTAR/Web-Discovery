import { createHash } from "node:crypto";
import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

const BASE = (process.argv[2] || "http://localhost:3100").replace(/\/$/, "");
const OUT = process.argv[3] || "docs/seo-baseline.json";

const PATHS = [
  "/",
  "/blog",
  "/blog?halaman=2",
  "/blog/celana-cargo-cara-memilih-model-bahan-dan-ukuran-tepat",
  "/blog/celana-chino-pengertian-jenis-dan-tips-memilih-yang-tepat",
  "/blog/celana-chino-cocok-dipadukan-dengan-baju-apa-ini-panduannya",
  "/kategori",
  "/kategori/celana",
  "/katalog",
  "/tentang-kami",
];

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*"([^"]*)"/g)) {
    out[m[1].toLowerCase()] = m[2];
  }
  return out;
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function textOf(html) {
  return decodeEntities(
    html
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/\s+/g, " ")
    .trim();
}

function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stable(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function hash(value) {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}

async function capture(path) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const html = await res.text();
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? html;

  const title = decodeEntities(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
  const metas = [...html.matchAll(/<meta\s+[^>]*>/gi)].map((m) => attrs(m[0]));
  const description = metas.find((m) => m.name === "description")?.content ?? "";
  const robots = metas.find((m) => m.name === "robots")?.content ?? "";
  const og = {};
  const twitter = {};
  for (const meta of metas) {
    if (meta.property?.startsWith("og:") && meta.content !== undefined) og[meta.property] = meta.content;
    if (meta.name?.startsWith("twitter:") && meta.content !== undefined) twitter[meta.name] = meta.content;
  }

  const canonical =
    [...html.matchAll(/<link\s+[^>]*>/gi)]
      .map((m) => attrs(m[0]))
      .find((a) => a.rel === "canonical")?.href ?? "";

  const jsonLd = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    const data = JSON.parse(m[1]);
    return hash(stable(data));
  });

  const outline = [...main.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/gi)].map(
    (m) => `h${m[1]}: ${textOf(m[2])}`
  );

  const wordCount = textOf(main).split(/\s+/).filter(Boolean).length;

  const links = [...main.matchAll(/<a\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const internalLinks = links.filter((a) => a.href?.startsWith("/") && !a.href.startsWith("//")).length;
  const relLinks = links
    .filter((a) => a.rel)
    .map((a) => ({ href: a.href ?? "", rel: a.rel }))
    .sort((a, b) => `${a.href}|${a.rel}`.localeCompare(`${b.href}|${b.rel}`));

  const images = [...main.matchAll(/<img\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const imageInfo = images.map((img) => ({
    src: img.src ?? "",
    alt: img.alt ?? "",
    width: img.width ?? "",
    height: img.height ?? "",
    loading: img.loading ?? "",
    decoding: img.decoding ?? "",
    fetchpriority: img.fetchpriority ?? "",
  }));

  return {
    status: res.status,
    title,
    description,
    canonical,
    robots,
    og,
    twitter,
    jsonLdCount: jsonLd.length,
    jsonLdHashes: [...jsonLd].sort(),
    h1Count: outline.filter((h) => h.startsWith("h1:")).length,
    outline,
    wordCount,
    internalLinks,
    relLinks,
    imageCount: imageInfo.length,
    images: imageInfo,
  };
}

const pages = {};
for (const path of PATHS) {
  pages[path] = await capture(path);
  process.stdout.write(`captured ${path}\n`);
}

const output = {
  base: BASE,
  capturedAt: new Date().toISOString(),
  paths: PATHS,
  pages,
};

await mkdir(dirname(OUT), { recursive: true });
await writeFile(OUT, JSON.stringify(output, null, 2) + "\n");
process.stdout.write(`saved ${OUT}\n`);
