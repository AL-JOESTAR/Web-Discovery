# Chrome Extension v0 — Shopee Affiliate Link

Extension Chrome (Manifest V3) untuk membuat link afiliasi Shopee dari halaman
produk yang sedang terbuka. Untuk testing lokal — tidak ada build step, tidak
ada dependency npm, tidak ada content script yang berjalan otomatis.

## Isi folder

| File | Fungsi |
|---|---|
| `manifest.json` | Manifest V3; permission: `storage`, `activeTab`, `clipboardWrite`; host: `https://shopee.co.id/*` |
| `popup.html` / `popup.js` | Popup: deteksi tab aktif, tampilkan link, tombol salin |
| `options.html` / `options.js` | Halaman Pengaturan: simpan Affiliate ID |
| `shopee.js` | Logika konversi (port dari `src/lib/shopee.ts`) |
| `icons/` | Ikon PNG buatan sendiri (16/48/128) |
| `test-shopee.mjs` | Skrip uji node + perbandingan dengan `src/lib/shopee.ts` |

## Cara memuat (Load unpacked)

1. Buka `chrome://extensions` di Chrome.
2. Aktifkan **Developer mode** (sakelar di pojok kanan atas).
3. Klik **Load unpacked**.
4. Pilih folder `extension/` ini (folder yang berisi `manifest.json`).
5. Ikon extension muncul di toolbar. (Opsional) klik ikon puzzle → pin.

## Cara mengisi Affiliate ID

1. Klik ikon extension → klik **Buka Pengaturan** (atau klik kanan ikon →
   **Options**).
2. Isi Affiliate ID dari dashboard Shopee Affiliate: **angka saja, tanpa
   awalan `an_`** (awalan `an_` yang ikut tertempel otomatis dibuang).
3. Klik **Simpan**, lihat konfirmasi **Tersimpan ✓**.

ID disimpan di `chrome.storage.local` browser Anda saja. Tidak ada file di
folder ini yang menyimpan ID, token, atau data pribadi.

## Cara menguji

1. Buka halaman produk Shopee (`https://shopee.co.id/product/...`).
2. Klik ikon extension:
   - Bukan halaman produk → pesan **"Buka halaman produk Shopee"**.
   - ID belum diisi → pesan + tombol **Buka Pengaturan** (link tidak dibuat).
   - Produk + ID → tampil **URL bersih** dan **Link afiliasi**; klik
     **Salin Link Afiliasi** → **Tersalin ✓**.
3. Tempel link ke tab baru: harus 1 redirect ke halaman produk yang sama
   (parameter pelacak seperti `utm_*`, `mmp_pid`, `uls_trackid` sudah dibuang).

Uji logika (tanpa Chrome), dari root repo:

```bash
node --experimental-strip-types extension/test-shopee.mjs
```

Harus menghasilkan `37 pass, 0 fail`. Skrip itu juga membandingkan output
`extension/shopee.js` dengan `src/lib/shopee.ts` pada input yang sama.

## Cara menghapus

1. Buka `chrome://extensions`.
2. Klik **Remove** pada "Shopee Affiliate Link".
3. Affiliate ID ikut terhapus (tersimpan di storage extension).

## Catatan perilaku (v0)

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
