// Popup: baca URL tab aktif, tampilkan link afiliasi + salin ke clipboard,
// dan kirim URL bersih ke halaman admin (prefill ?url=).
// Tidak ada content script — semua lewat chrome.tabs + chrome.storage.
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

  // Bukan halaman produk shopee.co.id (host saja, aturan sama dengan shopee.ts).
  if (!ShopeeAffiliate.isShopeeProductUrl(tab.url)) {
    render('<p class="msg">Buka halaman produk Shopee</p>');
    return;
  }

  const clean = ShopeeAffiliate.stripTrackingParams(tab.url);
  const result = id ? ShopeeAffiliate.makeShopeeAffiliateLink(tab.url, id) : null;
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
    // Defensif: ID sudah non-kosong tapi gagal juga — arahkan ke Options.
    html +=
      '<p class="msg" id="id-error"></p>' +
      '<button type="button" data-open-options>Buka Pengaturan</button>';
  } else {
    html +=
      '<p class="msg">Affiliate ID belum diisi. ' +
      "Isi dulu agar link afiliasi bisa dibuat.</p>" +
      '<button type="button" data-open-options>Buka Pengaturan</button>';
  }

  // --- Bagian alamat admin: Kirim ke Admin (independen dari Affiliate ID) ---
  const dest = ShopeeAffiliate.buildAdminPrefillUrl(adminRaw, clean);
  if (dest) {
    html += '<button type="button" id="send">Kirim ke Admin</button>';
  } else {
    html +=
      '<p class="msg">Alamat admin belum diisi untuk fitur Kirim ke Admin.</p>' +
      '<button type="button" class="link-btn" data-open-options>Buka Pengaturan</button>';
  }

  render(html);

  const cleanEl = document.getElementById("clean");
  if (cleanEl) cleanEl.textContent = clean;
  const resultEl = document.getElementById("result");
  const idErrorEl = document.getElementById("id-error");
  if (idErrorEl && result) idErrorEl.textContent = result.error;

  document.querySelectorAll("[data-open-options]").forEach((el) =>
    el.addEventListener("click", openOptions)
  );

  const sendBtn = document.getElementById("send");
  if (sendBtn && dest) {
    sendBtn.addEventListener("click", () => {
      chrome.tabs.create({ url: dest });
    });
  }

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
}

main().catch(() => {
  render('<p class="msg">Terjadi kesalahan. Coba buka popup lagi.</p>');
});
