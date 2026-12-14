# Chrome Extension v2 — Shopee Affiliate Link

Extension Chrome (Manifest V3) untuk membuat link afiliasi Shopee dari halaman
produk yang sedang terbuka, plus tombol **Kirim ke Admin** yang membuka
halaman admin dengan URL produk dan data produk (nama, harga, gambar, rating,
jumlah ulasan) sudah terisi (prefill query). Untuk testing lokal — tidak ada
build step, tidak ada dependency npm, tidak ada content script yang berjalan
otomatis.

## Isi folder

| File | Fungsi |
|---|---|
| `manifest.json` | Manifest V3; permission: `storage`, `activeTab`, `clipboardWrite`, `scripting`; host: `shopee.co.id` dan `www.shopee.co.id` |
| `popup.html` / `popup.js` | Popup: deteksi tab aktif, link + salin, Kirim ke Admin, Diagnosis halaman |
| `options.html` / `options.js` | Halaman Pengaturan: simpan Affiliate ID dan Alamat admin |
| `shopee.js` | Logika konversi link + pembentukan URL tujuan admin |
| `parse-product.js` | Parser data produk dari JSON-LD dan meta (tanpa DOM) |
| `icons/` | Ikon PNG buatan sendiri (16/48/128) |
| `test-shopee.mjs` | Uji konversi link + perbandingan dengan `src/lib/shopee.ts` |
| `test-admin-url.mjs` | Uji URL tujuan tombol Kirim ke Admin |
| `test-parse-product.mjs` | Uji parser harga/rating/ulasan/nama/gambar |

## Cara memuat (Load unpacked)

1. Buka `chrome://extensions` di Chrome.
2. Aktifkan **Developer mode** (sakelar di pojok kanan atas).
3. Klik **Load unpacked**.
4. Pilih folder `extension/` ini (folder yang berisi `manifest.json`).
5. Ikon extension muncul di toolbar. (Opsional) klik ikon puzzle → pin.

## Cara mengisi Pengaturan

1. Klik ikon extension → klik **Buka Pengaturan** (atau klik kanan ikon →
   **Options**).
2. **Affiliate ID** (opsional, untuk tombol Salin Link Afiliasi): angka saja,
   tanpa awalan `an_` (awalan `an_` yang ikut tertempel otomatis dibuang).
3. **Alamat admin** (opsional, untuk tombol Kirim ke Admin): alamat dasar
   site admin Anda, contoh `https://domain-anda.com` atau
   `http://localhost:3000`. Wajib `http://` atau `https://`; slash di akhir
   otomatis dibuang; tidak boleh ada query/hash. Tidak ada nilai default.
4. Klik **Simpan**, lihat konfirmasi **Tersimpan ✓**.

Affiliate ID dan Alamat admin saling independen — salah satu saja sudah
cukup untuk menyimpan. Keduanya disimpan di `chrome.storage.local` browser
Anda saja. Tidak ada file di folder ini yang menyimpan ID, token, domain,
atau data pribadi.

## Cara memakai

1. Buka halaman produk Shopee (`https://shopee.co.id/product/...` atau
   `https://www.shopee.co.id/product/...`).
2. Klik ikon extension:
   - Bukan halaman produk → pesan **"Buka halaman produk Shopee"**.
   - **Salin Link Afiliasi** butuh Affiliate ID; jika kosong → pesan +
     tombol **Buka Pengaturan**.
   - **Kirim ke Admin** butuh Alamat admin; jika kosong → pesan + tautan
     **Buka Pengaturan**.
3. **Kirim ke Admin**: sekali saat diklik, extension membaca halaman aktif
   (JSON-LD Product, lalu meta `og:`/`product:price:`) **tanpa request
   tambahan ke Shopee**, lalu membuka tab baru:
   `<alamat-admin>/admin/affiliate/baru?url=<URL bersih>&nama=...&harga=...&gambar=...&rating=...&rating_count=...`
   - URL yang dikirim adalah URL **bersih** (param pelacak dibuang) — server
     yang mengonversi jadi link afiliasi saat disimpan.
   - Field yang tidak terbaca atau tidak valid **tidak dikirim** (kolom
     dibiarkan kosong) — bukan tebakan.
   - Jika JSON-LD dan meta kosong/gagal dibaca: form tetap terbuka dengan
     `?url=` saja dan popup menampilkan pesan singkat.
4. **WAJIB periksa semua kolom sebelum menekan Simpan.** Hasil bacaan
   otomatis bisa tidak sesuai halaman; admin bertanggung jawab memperbaikinya.
5. **Diagnosis halaman** (tombol di popup): mencetak struktur halaman aktif
   (JSON-LD terpangkas, meta, kandidat DOM) ke kotak di popup — untuk
   dikirim saat melaporkan masalah. Hasil bisa disalin ke clipboard.
   Tidak ada request jaringan tambahan.
6. **Catatan**: Anda harus sudah **login admin** di tab itu. Jika belum
   login, query prefill hilang setelah login (redirect login hanya membawa
   path) — buka ulang dari extension setelah login.

Uji logika (tanpa Chrome), dari root repo:

```bash
node --experimental-strip-types extension/test-shopee.mjs
node extension/test-admin-url.mjs
node extension/test-parse-product.mjs
```

Harus menghasilkan `39 pass, 0 fail`, `29 pass, 0 fail`, dan
`44 pass, 0 fail`. Skrip pertama juga membandingkan `extension/shopee.js`
dengan `src/lib/shopee.ts` pada input yang sama.

## Cara menghapus

1. Buka `chrome://extensions`.
2. Klik **Remove** pada "Shopee Affiliate Link".
3. Affiliate ID dan Alamat admin ikut terhapus (tersimpan di storage
   extension).

## Catatan perilaku (v2)

- Sumber data per field, urut: **JSON-LD `Product`** lalu **meta**
  (`og:title`, `og:image`, `product:price:amount` dengan mata uang
  IDR/kosong). **DOM belum dipakai** — menunggu hasil Diagnosis halaman
  dari halaman nyata (Tahap 2).
- Harga: "Rp1.299.000" → 1299000; rentang "Rp100.000 - Rp150.000" →
  100000. Ulasan: "1,1rb" → 1100, "10rb+" → 10000. Rating di luar 0–5
  diabaikan.
- Total URL tujuan maksimal 2000 karakter: gambar dibuang dulu, lalu nama
  dipotong.
- Hanya host `shopee.co.id` / `www.shopee.co.id` yang dibungkus jadi link
  afiliasi; `s.shopee.co.id`, `shp.ee`, `shope.ee` dibiarkan (tidak dobel).
- `sub_id` selalu `web` — bukan input pengguna. ID kosong = link tidak
  dibuat. Path halaman tidak dicek (aturan sama dengan `src/lib/shopee.ts`).
- Selisih yang disengaja dibanding `src/lib/shopee.ts`: extension juga
  membuang `mmp_pid` dan `uls_trackid`; `extraParams` dan `image_ids`
  dipertahankan di keduanya.
- Membaca halaman hanya saat pengguna mengklik tombol (sekali per klik);
  tidak ada content script otomatis, tidak ada crawling, tidak ada request
  tambahan ke Shopee. `tabs.create` dan `scripting.executeScript` pada tab
  host sendiri tidak butuh permission host tambahan.
