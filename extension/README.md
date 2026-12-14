# Chrome Extension v1 — Shopee Affiliate Link

Extension Chrome (Manifest V3) untuk membuat link afiliasi Shopee dari halaman
produk yang sedang terbuka, plus tombol **Kirim ke Admin** yang membuka
halaman admin dengan URL produk sudah terisi (prefill `?url=`). Untuk
testing lokal — tidak ada build step, tidak ada dependency npm, tidak ada
content script yang berjalan otomatis.

## Isi folder

| File | Fungsi |
|---|---|
| `manifest.json` | Manifest V3; permission: `storage`, `activeTab`, `clipboardWrite`; host: `shopee.co.id` dan `www.shopee.co.id` |
| `popup.html` / `popup.js` | Popup: deteksi tab aktif, tampilkan link, tombol salin, tombol Kirim ke Admin |
| `options.html` / `options.js` | Halaman Pengaturan: simpan Affiliate ID dan Alamat admin |
| `shopee.js` | Logika konversi + pembentukan URL tujuan admin (port dari `src/lib/shopee.ts`) |
| `icons/` | Ikon PNG buatan sendiri (16/48/128) |
| `test-shopee.mjs` | Skrip uji node + perbandingan dengan `src/lib/shopee.ts` |
| `test-admin-url.mjs` | Skrip uji URL tujuan tombol Kirim ke Admin |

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
3. **Kirim ke Admin**: tab baru membuka
   `<alamat-admin>/admin/affiliate/baru?url=<URL produk bersih>`.
   URL yang dikirim adalah URL **bersih** (param pelacak dibuang) — server
   yang mengonversi jadi link afiliasi saat disimpan.
4. **Catatan**: Anda harus sudah **login admin** di tab itu. Jika belum
   login, sesi login tidak membawa query `?url=` kembali (redirect login
   hanya membawa path) — setelah login Anda perlu membuka ulang dari
   extension.

Uji logika (tanpa Chrome), dari root repo:

```bash
node --experimental-strip-types extension/test-shopee.mjs
node extension/test-admin-url.mjs
```

Harus menghasilkan `39 pass, 0 fail` dan `20 pass, 0 fail`. Skrip pertama
juga membandingkan output `extension/shopee.js` dengan `src/lib/shopee.ts`
pada input yang sama.

## Cara menghapus

1. Buka `chrome://extensions`.
2. Klik **Remove** pada "Shopee Affiliate Link".
3. Affiliate ID dan Alamat admin ikut terhapus (tersimpan di storage
   extension).

## Catatan perilaku (v1)

- Hanya host `shopee.co.id` / `www.shopee.co.id` yang dibungkus jadi link
  afiliasi; `s.shopee.co.id`, `shp.ee`, `shope.ee` dibiarkan (tidak dobel).
- `sub_id` selalu `web` — bukan input pengguna.
- ID kosong = link tidak dibuat (tidak pernah `affiliate_id=undefined`).
- Path halaman tidak dicek (aturan yang sama dengan `src/lib/shopee.ts`);
  semua URL di host produk ikut dibungkus.
- Selisih yang disengaja dibanding `src/lib/shopee.ts`: extension juga
  membuang `mmp_pid` dan `uls_trackid` (dari hasil klik afiliasi), dan pesan
  error ID kosong menunjuk halaman Pengaturan. `extraParams` dan
  `image_ids` dipertahankan di keduanya.
- Tombol Kirim ke Admin tidak butuh permission tambahan (`tabs.create` bebas
  permission); Affiliate ID dan Alamat admin saling independen.
