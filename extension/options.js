// Halaman Options: simpan Affiliate ID ke chrome.storage.local.

"use strict";

const STORAGE_KEY = "affiliateId";
const input = document.getElementById("affiliate-id");
const errorEl = document.getElementById("error");
const savedEl = document.getElementById("saved");

chrome.storage.local.get(STORAGE_KEY).then((stored) => {
  const value = String(stored[STORAGE_KEY] || "");
  if (value) input.value = value;
});

document.getElementById("save").addEventListener("click", async () => {
  errorEl.hidden = true;
  savedEl.hidden = true;

  let value = input.value.trim();
  // Pengguna sering menempel ID lengkap dengan awalan — buang otomatis.
  if (/^an_/i.test(value)) value = value.slice(3);

  if (!value) {
    errorEl.hidden = false;
    errorEl.textContent = "Affiliate ID wajib diisi.";
    return;
  }
  if (!/^\d+$/.test(value)) {
    errorEl.hidden = false;
    errorEl.textContent = "Gunakan angka saja, tanpa awalan an_ atau karakter lain.";
    return;
  }

  await chrome.storage.local.set({ [STORAGE_KEY]: value });
  input.value = value;
  savedEl.hidden = false;
  setTimeout(() => {
    savedEl.hidden = true;
  }, 2000);
});
