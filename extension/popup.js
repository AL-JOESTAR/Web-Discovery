// Popup: baca URL tab aktif, tampilkan link afiliasi, salin ke clipboard.
// Tidak ada content script — semua lewat chrome.tabs + chrome.storage.

"use strict";

const STORAGE_KEY = "affiliateId";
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
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const id = String(stored[STORAGE_KEY] || "").trim();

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

  // Jangan membuat link tanpa ID.
  if (!id) {
    render(
      '<p class="msg">Affiliate ID belum diisi. ' +
        "Isi dulu agar link afiliasi bisa dibuat.</p>" +
        '<button type="button" id="open-options">Buka Pengaturan</button>'
    );
    document.getElementById("open-options").addEventListener("click", openOptions);
    return;
  }

  const clean = ShopeeAffiliate.stripTrackingParams(tab.url);
  const result = ShopeeAffiliate.makeShopeeAffiliateLink(tab.url, id);
  if (!result.ok) {
    // Defensif: ID sudah non-kosong, tapi gagal juga — arahkan ke Options.
    render(
      '<p class="msg"></p><button type="button" id="open-options">Buka Pengaturan</button>'
    );
    view.querySelector(".msg").textContent = result.error;
    document.getElementById("open-options").addEventListener("click", openOptions);
    return;
  }

  render(
    '<span class="label">URL bersih</span>' +
      '<pre class="box" id="clean"></pre>' +
      '<span class="label">Link afiliasi</span>' +
      '<pre class="box" id="result"></pre>' +
      '<button type="button" id="copy">Salin Link Afiliasi</button>' +
      '<p class="err" id="copy-err" hidden></p>'
  );
  document.getElementById("clean").textContent = clean;
  document.getElementById("result").textContent = result.url;

  const copyBtn = document.getElementById("copy");
  const copyErr = document.getElementById("copy-err");
  copyBtn.addEventListener("click", async () => {
    copyErr.hidden = true;
    try {
      await navigator.clipboard.writeText(result.url);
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

main().catch(() => {
  render('<p class="msg">Terjadi kesalahan. Coba buka popup lagi.</p>');
});
