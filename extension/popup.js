// Popup: baca URL tab aktif, tampilkan link afiliasi + salin ke clipboard,
// kirim data produk (JSON-LD/meta) ke halaman admin (prefill query), dan
// mode diagnosis halaman. Tidak ada content script — semua lewat
// chrome.tabs + chrome.scripting.executeScript (sekali, saat diklik).
// Affiliate ID dan alamat admin saling independen.

"use strict";

const STORAGE_KEY = "affiliateId";
const ADMIN_KEY = "adminUrl";
const view = document.getElementById("view");

function render(html) {
  view.innerHTML = html;
}

async function openOptions() {
  await chrome.runtime.openOptionsPage();
}

// --- Dibaca di dalam tab (executeScript): fungsi self-contained, tanpa closure.
// Mengembalikan string JSON-LD mentah + meta terkait produk.
function readProductRaw() {
  const ld = [...document.querySelectorAll('script[type="application/ld+json"]')]
    .map((s) => s.textContent || "")
    .filter(Boolean)
    .slice(0, 20);
  const metas = {};
  document.querySelectorAll("meta").forEach((m) => {
    const k = m.getAttribute("property") || m.getAttribute("name") || "";
    if (/^(og:|product:price|product:rating|twitter:(title|image))/.test(k)) {
      metas[k] = (m.getAttribute("content") || "").slice(0, 1000);
    }
  });
  return { ld, metas };
}

// Mode diagnosis: mencetak sumber yang benar-benar ada di halaman aktif
// (JSON-LD terpangkas, meta, kandidat DOM) — hanya baca, tanpa request.
function collectDiagnosis() {
  const ldRingkas = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
    const raw = (s.textContent || "").slice(0, 3000);
    try {
      const j = JSON.parse(s.textContent || "{}");
      ldRingkas.push({
        type: j["@type"] || (Array.isArray(j) ? j.map((x) => x && x["@type"]) : typeof j),
        ringkas: JSON.stringify(j).slice(0, 1500),
      });
    } catch {
      ldRingkas.push({ type: "PARSE_ERR", ringkas: raw.slice(0, 300) });
    }
  });
  const metas = {};
  document.querySelectorAll("meta").forEach((m) => {
    const k = m.getAttribute("property") || m.getAttribute("name") || "";
    if (/^(og:|product:|twitter:|description$)/.test(k)) {
      metas[k] = (m.getAttribute("content") || "").slice(0, 300);
    }
  });
  const dom = {
    h1: [...document.querySelectorAll("h1")]
      .slice(0, 5)
      .map((e) => (e.textContent || "").trim().slice(0, 150)),
    kandidatRp: [...document.querySelectorAll("span,div,p,section")]
      .filter((e) => e.children.length === 0 && /Rp\s?[\d.]+/.test(e.textContent || ""))
      .slice(0, 8)
      .map((e) => (e.textContent || "").trim().slice(0, 80)),
    kandidatRating: [
      ...document.querySelectorAll(
        '[class*="rating" i],[class*="star" i],[data-testid*="rating" i]'
      ),
    ]
      .slice(0, 8)
      .map((e) => ({
        tag: e.tagName.toLowerCase(),
        cls: String(e.className || "").slice(0, 80),
        teks: (e.textContent || "").trim().slice(0, 80),
      })),
  };
  return {
    url: location.href,
    title: document.title,
    ldRingkas,
    metas,
    dom,
  };
}

function statusMessage(html) {
  const el = document.getElementById("status");
  if (el) {
    el.hidden = false;
    el.textContent = html;
  }
}

async function main() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  const stored = await chrome.storage.local.get([STORAGE_KEY, ADMIN_KEY]);
  const id = String(stored[STORAGE_KEY] || "").trim();
  const adminRaw = String(stored[ADMIN_KEY] || "");

  if (!tab || !tab.url) {
    render(
      '<p class="msg">Tidak bisa membaca tab aktif. ' +
        "Buka halaman produk Shopee lalu klik ikon extension ini lagi.</p>"
    );
    return;
  }

  if (!ShopeeAffiliate.isShopeeProductUrl(tab.url)) {
    render('<p class="msg">Buka halaman produk Shopee</p>');
    return;
  }

  const clean = ShopeeAffiliate.stripTrackingParams(tab.url);
  const result = id ? ShopeeAffiliate.makeShopeeAffiliateLink(tab.url, id) : null;
  const adminBase = ShopeeAffiliate.normalizeAdminBase(adminRaw);
  let html = "";

  // --- Bagian Affiliate ID (aturan v0): link afiliasi + salin ---
  if (result && result.ok) {
    html +=
      '<span class="label">URL bersih</span>' +
      '<pre class="box" id="clean"></pre>' +
      '<span class="label">Link afiliasi</span>' +
      '<pre class="box" id="result"></pre>' +
      '<button type="button" id="copy">Salin Link Afiliasi</button>' +
      '<p class="err" id="copy-err" hidden></p>';
  } else if (result) {
    html +=
      '<p class="msg" id="id-error"></p>' +
      '<button type="button" data-open-options>Buka Pengaturan</button>';
  } else {
    html +=
      '<p class="msg">Affiliate ID belum diisi. ' +
      "Isi dulu agar link afiliasi bisa dibuat.</p>" +
      '<button type="button" data-open-options>Buka Pengaturan</button>';
  }

  // --- Kirim ke Admin (independen dari Affiliate ID) ---
  if (adminBase) {
    html += '<button type="button" id="send">Kirim ke Admin</button>';
  } else {
    html +=
      '<p class="msg">Alamat admin belum diisi untuk fitur Kirim ke Admin.</p>' +
      '<button type="button" class="link-btn" data-open-options>Buka Pengaturan</button>';
  }

  // --- Diagnosis halaman (Tahap 1: umpan balik struktur halaman nyata) ---
  html +=
    '<button type="button" class="link-btn" id="diagnose">Diagnosis halaman</button>' +
    '<p class="err" id="diag-err" hidden></p>' +
    '<pre class="box" id="diag-out" hidden></pre>' +
    '<button type="button" id="diag-copy" hidden>Salin Hasil Diagnosis</button>' +
    '<p class="msg" id="status" hidden></p>';

  render(html);

  const cleanEl = document.getElementById("clean");
  if (cleanEl) cleanEl.textContent = clean;
  const resultEl = document.getElementById("result");
  const idErrorEl = document.getElementById("id-error");
  if (idErrorEl && result) idErrorEl.textContent = result.error;

  document.querySelectorAll("[data-open-options]").forEach((el) =>
    el.addEventListener("click", openOptions)
  );

  // Salin link afiliasi (v0).
  const copyBtn = document.getElementById("copy");
  const copyErr = document.getElementById("copy-err");
  if (copyBtn && resultEl) {
    copyBtn.addEventListener("click", async () => {
      copyErr.hidden = true;
      try {
        await navigator.clipboard.writeText(resultEl.textContent);
        copyBtn.textContent = "Tersalin ✓";
        copyBtn.classList.add("done");
        setTimeout(() => {
          copyBtn.textContent = "Salin Link Afiliasi";
          copyBtn.classList.remove("done");
        }, 1500);
      } catch {
        copyErr.hidden = false;
        copyErr.textContent = "Gagal menyalin — salin manual dari kotak di atas.";
      }
    });
  }

  // Kirim ke Admin: baca JSON-LD/meta sekali saat diklik, lalu buka form.
  const sendBtn = document.getElementById("send");
  if (sendBtn && adminBase) {
    sendBtn.addEventListener("click", async () => {
      sendBtn.disabled = true;
      let fields = {};
      let readOk = false;
      try {
        const [injected] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: readProductRaw,
        });
        if (injected && injected.result) {
          readOk = true;
          const raw = injected.result;
          const ld = ShopeeParse.extractFromLd(raw.ld, tab.url);
          const meta = ShopeeParse.extractFromMeta(raw.metas, tab.url);
          if (Object.keys(ld).length > 0) {
            // Blok JSON-LD cocok dengan halaman: LD menang, meta melengkapi.
            fields = Object.assign({}, meta, ld);
          } else {
            // Tidak ada blok cocok (produk lama menumpuk): ?url= saja —
            // kecuali gambar og:image bila og:url cocok dengan URL tab.
            fields = meta.gambar ? { gambar: meta.gambar } : {};
          }
        }
      } catch {
        readOk = false;
      }
      const dest = ShopeeAffiliate.buildAdminPrefillUrl(adminBase, clean, fields);
      if (readOk && Object.keys(fields).length > 0) {
        chrome.tabs.create({ url: dest });
        return;
      }
      // Gagal total / JSON-LD+meta kosong: buka form dengan ?url= saja + pesan.
      statusMessage(
        readOk
          ? "Data produk tidak ditemukan di halaman — membuka form dengan URL saja."
          : "Halaman tidak bisa dibaca — membuka form dengan URL saja."
      );
      setTimeout(() => {
        chrome.tabs.create({
          url: ShopeeAffiliate.buildAdminPrefillUrl(adminBase, clean),
        });
      }, 600);
    });
  }

  // Diagnosis: kumpulkan struktur halaman, tampilkan, bisa disalin.
  const diagBtn = document.getElementById("diagnose");
  const diagOut = document.getElementById("diag-out");
  const diagCopy = document.getElementById("diag-copy");
  const diagErr = document.getElementById("diag-err");
  if (diagBtn) {
    diagBtn.addEventListener("click", async () => {
      diagErr.hidden = true;
      try {
        const [injected] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: collectDiagnosis,
        });
        const text = JSON.stringify(injected && injected.result, null, 2);
        diagOut.hidden = false;
        diagOut.textContent = text;
        diagCopy.hidden = false;
      } catch {
        diagErr.hidden = false;
        diagErr.textContent = "Gagal membaca halaman ini.";
      }
    });
    diagCopy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(diagOut.textContent);
        diagCopy.textContent = "Tersalin ✓";
        setTimeout(() => {
          diagCopy.textContent = "Salin Hasil Diagnosis";
        }, 1500);
      } catch {
        diagErr.hidden = false;
        diagErr.textContent = "Gagal menyalin — pilih teks di kotak lalu salin manual.";
      }
    });
  }
}

main().catch(() => {
  render('<p class="msg">Terjadi kesalahan. Coba buka popup lagi.</p>');
});
