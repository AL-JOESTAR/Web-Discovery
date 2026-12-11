// Ambil GSC_REFRESH_TOKEN sekali lewat OAuth loopback (Desktop app client).
// Pakai: node scripts/gsc-auth.mjs
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { createServer } from "node:http";

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const PORT = 8976;
const REDIRECT_URI = `http://localhost:${PORT}`;
const TIMEOUT_MS = 5 * 60 * 1000;

// Node tidak memuat .env.local sendiri, jadi baca manual sebagai cadangan.
async function loadEnv() {
  if (process.env.GSC_OAUTH_CLIENT_ID && process.env.GSC_OAUTH_CLIENT_SECRET) return;
  let raw;
  try {
    raw = await readFile(new URL("../.env.local", import.meta.url), "utf8");
  } catch {
    return;
  }
  for (const line of raw.split("\n")) {
    const i = line.indexOf("=");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    if (key !== "GSC_OAUTH_CLIENT_ID" && key !== "GSC_OAUTH_CLIENT_SECRET") continue;
    if (!process.env[key]) process.env[key] = line.slice(i + 1).trim();
  }
}

function finish(code) {
  clearTimeout(timer);
  server.close(() => process.exit(code));
}

await loadEnv();
const clientId = process.env.GSC_OAUTH_CLIENT_ID;
const clientSecret = process.env.GSC_OAUTH_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  console.error(
    "GSC_OAUTH_CLIENT_ID / GSC_OAUTH_CLIENT_SECRET belum diisi (env atau .env.local)."
  );
  process.exit(1);
}

const verifier = randomBytes(32).toString("base64url");
const challenge = createHash("sha256").update(verifier).digest("base64url");
const state = randomBytes(16).toString("base64url");

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.search = new URLSearchParams({
  client_id: clientId,
  redirect_uri: REDIRECT_URI,
  response_type: "code",
  scope: SCOPE,
  // access_type=offline supaya dapat refresh_token; prompt=consent supaya
  // Google selalu mengembalikannya, bukan hanya saat pertama kali.
  access_type: "offline",
  prompt: "consent",
  state,
  code_challenge: challenge,
  code_challenge_method: "S256",
}).toString();

console.log("\nBuka URL ini di browser:\n");
console.log(authUrl.toString(), "\n");

const opener =
  process.platform === "darwin"
    ? "open"
    : process.platform === "win32"
      ? "start"
      : "xdg-open";
spawn(opener, [authUrl.toString()], { stdio: "ignore", detached: true }).on(
  "error",
  () => {}
);

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", REDIRECT_URI);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (!code || url.searchParams.get("state") !== state) {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Gagal: ${error ?? "code tidak valid"}. Lihat terminal.`);
    console.error(`\nGagal: ${error ?? "code tidak valid"}`);
    finish(1);
    return;
  }

  let data;
  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: REDIRECT_URI,
        code_verifier: verifier,
      }),
    });
    data = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(data.error_description ?? data.error ?? tokenRes.status);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(`Gagal menukar code: ${err.message}. Lihat terminal.`);
    console.error(`\nGagal menukar code: ${err.message}`);
    finish(1);
    return;
  }

  if (!data.refresh_token) {
    res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Google tidak mengirim refresh_token. Jalankan ulang script ini.");
    console.error("\nGoogle tidak mengirim refresh_token. Jalankan ulang script ini.");
    finish(1);
    return;
  }

  console.log("\nBerhasil. Tempel baris ini ke .env.local:\n");
  console.log(`GSC_REFRESH_TOKEN=${data.refresh_token}\n`);
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Berhasil — refresh token tercetak di terminal. Tab ini boleh ditutup.");
  finish(0);
});

server.on("error", (err) => {
  console.error(`\nGagal listen di ${REDIRECT_URI}: ${err.message}`);
  process.exit(1);
});

const timer = setTimeout(() => {
  console.error("\nWaktu habis (5 menit) sebelum menyelesaikan otorisasi.");
  server.close(() => process.exit(1));
}, TIMEOUT_MS);

server.listen(PORT, "127.0.0.1");
