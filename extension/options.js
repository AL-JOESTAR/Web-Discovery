// Halaman Options: simpan Affiliate ID dan Alamat admin ke chrome.storage.local.
// Kedua field saling independen — hanya divalidasi bila diisi, jadi pengguna
// hanya-alamat-admin (tanpa Affiliate ID) tetap bisa menyimpan.

"use strict";

const STORAGE_KEY = "affiliateId";
const ADMIN_KEY = "adminUrl";
const idInput = document.getElementById("affiliate-id");
const adminInput = document.getElementById("admin-url");
const idError = document.getElementById("id-error");
const adminError = document.getElementById("admin-error");
const savedEl = document.getElementById("saved");

chrome.storage.local.get([STORAGE_KEY, ADMIN_KEY]).then((stored) => {
  const idValue = String(stored[STORAGE_KEY] || "");
  const adminValue = String(stored[ADMIN_KEY] || "");
  if (idValue) idInput.value = idValue;
  if (adminValue) adminInput.value = adminValue;
});

document.getElementById("save").addEventListener("click", async () => {
  idError.hidden = true;
  adminError.hidden = true;
  savedEl.hidden = true;

  // Affiliate ID: wajib angka bila diisi; awalan an_ dibuang otomatis.
  let idValue = idInput.value.trim();
  if (/^an_/i.test(idValue)) idValue = idValue.slice(3);
  if (idValue && !/^\d+$/.test(idValue)) {
    idError.hidden = false;
    idError.textContent = "Gunakan angka saja, tanpa awalan an_ atau karakter lain.";
    return;
  }

  // Alamat admin: wajib http/https bila diisi, slash di akhir dibuang.
  const adminFilled = adminInput.value.trim() !== "";
  const adminValue = ShopeeAffiliate.normalizeAdminBase(adminInput.value);
  if (adminFilled && !adminValue) {
    adminError.hidden = false;
    adminError.textContent =
      "Alamat admin harus http:// atau https:// tanpa query atau hash.";
    return;
  }

  await chrome.storage.local.set({ [STORAGE_KEY]: idValue, [ADMIN_KEY]: adminValue });
  idInput.value = idValue;
  adminInput.value = adminValue;
  savedEl.hidden = false;
  setTimeout(() => {
    savedEl.hidden = true;
  }, 2000);
});
