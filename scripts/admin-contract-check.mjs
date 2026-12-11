#!/usr/bin/env node
// Gerbang kontrak form admin: bandingkan permukaan FormData saat ini
// terhadap baseline docs/admin-form-contract.json.
//
// Pemakaian:
//   node scripts/admin-contract-check.mjs           # bandingkan (exit 1 bila beda)
//   node scripts/admin-contract-check.mjs --write   # tulis ulang baseline
//
// shortcut: pemetaan berbasis regex, bukan parser AST. Cukup untuk string
// literal; ekspresi dinamis seperti fd.set(kunci, v) tidak terdeteksi dan
// karena itu tidak boleh dipakai di form admin selama aturan ini berlaku.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL("..", import.meta.url)));
const BASELINE = join(ROOT, "docs", "admin-form-contract.json");
const SCOPES = ["src/app/admin", "src/components/admin"];

const SET_RE = /\b(?:fd|formData|data)\.(?:set|append)\(\s*"([^"]+)"/g;
const GET_RE = /\b(?:fd|formData|data)\.get\(\s*"([^"]+)"/g;
// Hanya atribut name pada tag kontrol form sungguhan — name={...} pada
// komponen (mis. <Icon name="mail">) bukan bagian kontrak FormData.
const FORM_TAG_RE = /<(?:input|select|textarea|button|form)\b[^>]*>/g;
const NAME_RE = /\bname\s*=\s*(?:"([^"]*)"|\{\s*"([^"]*)"\s*\})/g;

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      // gsc = kartu statistik & chart murni tampilan, tanpa <form> maupun FormData.
      if (entry.name === "node_modules" || entry.name === "gsc") continue;
      walk(full, out);
    } else if (/\.tsx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function collect(keys, re, src) {
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(src)) !== null) keys.add(m[1] ?? m[2]);
}

function collectNames(src, names) {
  FORM_TAG_RE.lastIndex = 0;
  let tag;
  while ((tag = FORM_TAG_RE.exec(src)) !== null) {
    NAME_RE.lastIndex = 0;
    let attr;
    while ((attr = NAME_RE.exec(tag[0])) !== null) names.add(attr[1] ?? attr[2]);
  }
}

function scan() {
  const contract = {};
  const files = SCOPES.flatMap((scope) => walk(join(ROOT, scope))).sort();
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const sets = new Set();
    const gets = new Set();
    const names = new Set();
    collect(sets, SET_RE, src);
    collect(gets, GET_RE, src);
    collectNames(src, names);

    const entry = {};
    if (sets.size) entry.set = [...sets].sort();
    if (gets.size) entry.get = [...gets].sort();
    if (names.size) entry.name = [...names].sort();
    if (Object.keys(entry).length) {
      contract[relative(ROOT, file).split(sep).join("/")] = entry;
    }
  }
  return contract;
}

const current = scan();
const serialized = `${JSON.stringify(current, null, 2)}\n`;

if (process.argv.includes("--write")) {
  writeFileSync(BASELINE, serialized);
  console.log(`Baseline ditulis: ${BASELINE}`);
  process.exit(0);
}

let baseline;
try {
  baseline = JSON.parse(readFileSync(BASELINE, "utf8"));
} catch {
  console.error(`Baseline tidak bisa dibaca: ${BASELINE}`);
  console.error("Jalankan dengan --write terlebih dahulu.");
  process.exit(2);
}

const problems = [];
const files = new Set([...Object.keys(baseline), ...Object.keys(current)]);
for (const file of [...files].sort()) {
  const before = baseline[file] ?? {};
  const after = current[file] ?? {};
  for (const kind of ["set", "get", "name"]) {
    const a = before[kind] ?? [];
    const b = after[kind] ?? [];
    const removed = a.filter((k) => !b.includes(k));
    const added = b.filter((k) => !a.includes(k));
    if (removed.length) problems.push(`${file}: ${kind} hilang  -> ${removed.join(", ")}`);
    if (added.length) problems.push(`${file}: ${kind} baru   -> ${added.join(", ")}`);
  }
}

if (problems.length) {
  console.error("KONTRAK FORM BERUBAH:");
  for (const p of problems) console.error(`  - ${p}`);
  console.error("\nBaseline: docs/admin-form-contract.json");
  console.error("Kalau perubahan memang disengaja, jalankan: node scripts/admin-contract-check.mjs --write");
  process.exit(1);
}

const total = Object.values(current).reduce(
  (n, e) => n + (e.set?.length ?? 0) + (e.get?.length ?? 0) + (e.name?.length ?? 0),
  0,
);
console.log(`Kontrak form identik dengan baseline (${Object.keys(current).length} berkas, ${total} entri).`);
