# Elemen Stitch yang Dilewati (admin)

Aturan main: **Stitch = tampilan, kode = fitur**. Elemen Stitch yang butuh
logika/state/data/endpoint baru tidak dibuat — tidak ada tombol palsu.
Daftar ini adalah sisa selisih yang dilaporkan per halaman.

## Global

| Elemen Stitch | Alasan dilewati |
| --- | --- |
| Search, sort, pagination di semua tabel | Tidak ada di kode; butuh state + query baru |
| Filter status artikel (Semua / Terpublish / Draft) | Butuh state filter + query baru |
| Dialog "unsaved changes" sebelum tinggalkan form | Butuh listener navigasi + state baru |
| Toggle lihat-sandi di login | Butuh state `type` baru, tak ada di kode lama |
| `GuideCard` di halaman tanpa guide | Guide asli hanya `GUIDE_KATEGORI` & `GUIDE_HALAMAN`; halaman lain tetap tanpa guide |
| Toggle demo Stitch (`data-cat-view`, `art-state-btn`, `data-editor-state`, "Status Tampilan") | Rute terpisah sudah mewakilinya; route tidak digabung |
| Preset tema Stitch "Sage & Linen" / "Charcoal Monokrom" | Dipertahankan preset "Genteng / Emerald / Navy" yang sudah ada |
| Ikon Material Symbols | Repo tidak memuat font itu dan dependency ikon dilarang → SVG inline |

## Dashboard

| Elemen Stitch | Alasan dilewati |
| --- | --- |
| Tombol "Hubungkan Google OAuth" | Tidak ada alur koneksi di kode — OAuth disetel lewat `.env.local` |
| 4 kartu referensi kode error (401/403/404/429) | Pesan error asli dari API sudah ditampilkan apa adanya; kartu referensi statis berisiko menjelaskan kode yang tidak terjadi |

## Afiliasi

| Elemen Stitch | Alasan dilewati |
| --- | --- |
| Live preview produk afiliasi | Butuh fetch/endpoint preview baru |
| Pagination daftar afiliasi | Tidak ada di kode |

## Editor artikel

| Elemen Stitch | Alasan dilewati |
| --- | --- |
| Tab mobile "Tulis / Pengaturan SEO" | Memakai kolom bertumpuk seperti kode sekarang |
| Toggle status tampilan terpisah | Status tetap di-toggle dulu baru submit, sesuai kontrak form lama |

## Catatan

- Panduan "Membaca Laporan" di dashboard memakai `<details>` statis (markup
  murni, tanpa state) sehingga boleh dibuat.
- Nomor urut kolom "#" dihapus dari tabel GSC karena tabel Stitch memakai
  "Key" tanpa nomor — murni presentasi, data tidak berubah.
