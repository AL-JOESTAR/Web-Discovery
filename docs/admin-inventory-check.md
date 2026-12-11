# Inventaris Stitch ↔ Kode Admin (Tahap 0)

Tanggal: 9 Desember 2026 · Branch: `redesign/admin`

## Metode

- Sumber desain: project Stitch `4947407898521605202` — 23 screen admin (desktop 1280 + mobile 390), diunduh utuh ke `docs/stitch-admin/` (ter-gitignore, rujukan kerja). Versi tanpa blob base64: `docs/stitch-admin/_stripped/`.
- Design system Stitch: **"Laras"** (`list_design_systems`) + `tailwind.config.js` yang tertanam di tiap screen — inilah token yang dipakai screen admin.
- Sumber kebenaran fitur: **kode saat ini**. Elemen Stitch yang butuh logika/state/data/endpoint baru dicatat di `docs/admin-skipped.md` dan tidak dibuat.

## Token admin (dari `tailwind.config.js` Stitch)

Admin memakai palet **stone + satu aksen terakota**, terpisah dari token tema publik di `src/app/globals.css`.

| Peran | Hex | Kelas Stitch |
|---|---|---|
| `surface` | `#FAFAF9` | `bg-surface` |
| `surface-card` | `#FFFFFF` | `bg-surface-card` |
| `surface-container-low` | `#F5F5F4` | `bg-surface-container-low` |
| `surface-container` | `#E7E5E4` | `bg-surface-container` |
| `on-surface` | `#1C1917` | `text-on-surface` |
| `on-surface-variant` | `#78716C` | `text-on-surface-variant` |
| `outline` | `#A8A29E` | `text-outline` |
| `outline-variant` | `#E7E5E4` | `border-outline-variant` |
| `accent` / `accent-hover` | `#B5532F` / `#9E421F` | `bg-accent`, `bg-accent-hover` |
| `accent-container` / `on-accent-container` | `#FFEDE8` / `#7A1B08` | chip & badge lembut |
| `success` | `#15803D` (kon. `#DCFCE7`) | status Publish |
| `warning` | `#B45309` (kon. `#FEF3C7`) | status Draft |
| `error` | `#B91C1C` (kon. `#FEE2E2`) | status galat |
| `info` | `#1D4ED8` (kon. `#DBEAFE`) | status informasi |

- **Radius**: `sm` 6px, `DEFAULT` 8px (input/tombol), `md` 12px (kartu), `full` 9999px.
- **Spacing**: xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · 3xl 48 · `sidebar-width` 256 · `drawer-width` 288 · `mobile-header-height` 56 · `tap-target` 44.
- **Tipografi**: wordmark Playfair 20/28/700; headline Inter 24/32/600 (mobile 20/28); title 16/24 & 14/20 semibold; body 14/20 & 13/18; label 14/20/500, 12/16/500, 11/16/600.
- **Motion**: `state-change` 120ms ease-out; `surface-enter` 180ms `cubic-bezier(.2,0,0,1)`; hormati `prefers-reduced-motion`.
- **Bayangan**: tidak ada — hierarki lewat hairline 1px + kontras permukaan.

> Catatan: skala type admin Stitch (24px) **lebih kecil** dari design system publik (36px) — sengaja, panel admin padat.

## Ikon

Screen Stitch memakai glyph **Material Symbols** (`dashboard`, `article`, `terminal`, `link`, `sell`, `description`, `sticky_note_2`, `settings`, `logout`, `add`, `edit`, `delete`, `refresh`, `content_copy`, `push_pin`, `arrow_back`, `visibility`, `code`, `open_in_new`, …).

Repository **tidak memuat** Material Symbols, dan menambah library ikon dilarang. Solusi: **SVG inline** mengikuti pola `admin-nav.tsx` yang sudah ada (tanpa dependency baru).

## Inventaris per halaman

Keterangan: **✓ ada** = fitur sudah ada di kode, tinggal restyle · **Statis** = murni markup/CSS, boleh dibuat · **LEWAT** = butuh logika/state/data baru → dicatat di `docs/admin-skipped.md`.

### Shell (semua halaman)

| Elemen Stitch | Status | Catatan |
|---|---|---|
| Sidebar fixed 256px, wordmark Playfair "Fashion Admin", 9 nav berikon, footer email + Keluar | ✓ ada | `admin-nav.tsx`; tambah ikon SVG inline |
| Header mobile 56px (tombol menu + wordmark) | ✓ ada | |
| Bottom nav mobile 4 item (Prompt, Artikel, Link Afiliasi, **Menu**) | ✓ ada (3 item) | Tombol "Menu" hanya memicu `setOpen` yang sudah ada → Statis |
| Drawer mobile 288px | ✓ ada | Stitch tanpa `shadow-xl` → Statis |
| Status selalu berpasangan teks | ✓ ada | `StatusBadge` |

### Login

| Elemen Stitch | Status | Catatan |
|---|---|---|
| Kartu "Masuk ke Panel CMS", Email Admin, Kata Sandi, tombol Masuk | ✓ ada | `login-form.tsx` |
| Teks bantuan "Gunakan email resmi tim redaksi Laras." | Statis | |
| Tombol tampil/sembunyi sandi (`visibility`) | **LEWAT** | butuh state baru |
| Toggle demo "Status Tampilan: Normal / Simulasi Galat" | **LEWAT** | artefak demo Stitch |

### Dashboard — Search Console

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` "Search Console" + tombol "Perbarui data" | ✓ ada | `gsc/section.tsx` |
| Chip rentang 7 hari / 28 hari / 90 hari / 1 tahun | ✓ ada | `range-picker.tsx` |
| Kartu KPI (klik, impresi, CTR, posisi) | ✓ ada | `buildKpis` |
| Grafik "Tren Klik & Impression" dua sumbu | ✓ ada | `timeseries-chart.tsx` |
| Tabel "Query Teratas" (Key/Klik/Impr./CTR/Pos.) | ✓ ada | |
| Tabel "Halaman Teratas" | ✓ ada | |
| `<h2>` "Sitemap" + ringkasan | ✓ ada | `sitemapStats` |
| 4 state: kosong, setup OAuth, galat, tanpa properti | ✓ ada | |
| Ikon Material di judul bagian | Statis | SVG inline |

### Artikel

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` "Artikel" + tombol "Tulis Artikel" | ✓ ada | |
| 4 kartu statistik (Terpublish/Draft/Kategori/Halaman) | ✓ ada | `StatCard` |
| Tabel Judul/Kategori/Status/Tanggal/Aksi, Edit, Hapus | ✓ ada | |
| Dialog konfirmasi "Hapus data ini? Batal/Hapus" | ✓ ada (inline) | state `confirming` sudah ada → ubah jadi modal = Statis |
| Empty state "Belum ada artikel yang ditulis" | ✓ ada | |
| Filter status **Semua / Publish / Draft** | **LEWAT** | butuh state + penyaringan baru |
| Toggle demo "Status Tampilan: Normal / Kosong" | **LEWAT** | artefak demo Stitch |
| Pagination "Sebelumnya · 1 2 3 · Berikutnya" | **LEWAT** | butuh state + limit/offset baru |

### Editor Artikel

| Elemen Stitch | Status | Catatan |
|---|---|---|
| Header: kembali ke Artikel, judul, "Simpan Draft", tombol Publish | ✓ ada | |
| Panel: Judul, Meta Description, Excerpt, Tags | ✓ ada | |
| Toolbar rich text + tombol **Mode HTML** | ✓ ada | `rich-text-editor.tsx` |
| Konten, Gambar per Bagian, template Klasik/Hero Samping/Majalah | ✓ ada | |
| Focus Keyphrase, Slug URL, Kategori, Gambar Utama, galeri | ✓ ada | |
| Pratinjau SERP "Presentasi di Google" | ✓ ada | `serp-preview.tsx` |
| Chips demo "Editor Normal / Dibuka dari Prompt / Tanpa H2" | **LEWAT** | artefak demo Stitch |
| "Dialog Belum Disimpan" | **LEWAT** | aturan: jangan buat |
| Tab mobile "Tulis / Pengaturan SEO" | **LEWAT** | aturan: pakai kolom bertumpuk |

### Prompt

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` "Buat Artikel dari Prompt" | ✓ ada | `prompt-panel.tsx` |
| Topik, Link Afiliasi, Filter Kategori, Tambah Produk | ✓ ada | |
| "Template Prompt" + tombol "Reset ke bawaan" | ✓ ada | reset sudah ada di kode |
| "Prompt Siap Pakai" + "Salin Prompt" | ✓ ada | |
| "Langkah Penggunaan" | ✓ ada | |

### Link Afiliasi

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` "Link Afiliasi" + tombol tambah | ✓ ada | |
| Tabel Gambar/Nama/Harga/Kategori/Marketplace/URL/Aksi + Hapus | ✓ ada | `affiliate-table.tsx` |
| Form: Nama, URL, Kategori, Marketplace, Harga, Rating, Ulasan, Gambar, Simpan | ✓ ada | `affiliate-form.tsx` |
| **Pratinjau Kartu Produk** (live) | **LEWAT** | aturan + memang tidak ada di kode |
| Pagination | **LEWAT** | butuh state + limit baru |

### Kategori · Halaman Statis · Catatan

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` + tombol "Tambah …" | ✓ ada | |
| Tabel daftar + Edit + Hapus | ✓ ada | |
| Form isi + "Batal" + "Simpan …" | ✓ ada | |
| Catatan: "Sematkan di bagian atas" (pin) + ikon `push_pin` | ✓ ada | `pin-button.tsx` |
| Halaman: toolbar B/I/list/link, toggle "Publikasikan" | ✓ ada | |
| Kategori: pratinjau SERP "Pratinjau di Google" | Statis | `SerpPreview` sudah ada, tinggal dipakai ulang |
| Toggle demo "Daftar … / Form …" (`data-cat-view`) | **LEWAT** | artefak demo Stitch — rute terpisah (`/`, `/baru`, `/[id]`) sudah mewakili kedua tampilan |
| GuideCard | ✓ ada | hanya di Kategori & Halaman (satu-satunya yang punya guide) |

### Pengaturan

| Elemen Stitch | Status | Catatan |
|---|---|---|
| `<h1>` "Pengaturan" | ✓ ada | |
| Nav bagian berikon: Info Website & SEO · Sosial Media · Visual Theme · Landing Hero/Tentang/Shop | Statis | anchor ke `Fieldset` yang sudah ada |
| 6 Fieldset + seluruh field | ✓ ada | `settings-form.tsx` |
| Tombol "Unggah" (Logo, OG Image) & "Ganti Gambar" (Hero, Tentang) | ✓ ada | `ImageUpload` |
| Visual Theme: 7 token warna, preset, reset, pratinjau | ✓ ada | `theme-editor.tsx` — reset & preset **sudah ada**, tidak dilewati |
| "Simpan Perubahan" | ✓ ada | |
| Preset Stitch "Terracotta Editorial / Sage & Linen / Charcoal Monokrom" | selisih | kode memakai "Genteng / Emerald / Navy / …" — nilai palet berbeda, menggantinya = mengubah fitur |

## Rekap

- **Statis (boleh dibuat)**: token & gaya, ikon SVG inline, nav bagian Pengaturan, tombol "Menu" bottom-nav, modal konfirmasi hapus, teks bantuan login, SERP preview kategori.
- **DILEWATI (butuh logika baru)**: filter status artikel, pagination (artikel & afiliasi), toggle tampil/sembunyi sandi, live preview produk afiliasi, tab mobile editor, dialog unsaved-changes, semua chip/toggle demo Stitch.
- **Artefak demo Stitch** (bukan fitur, tidak diadopsi): "Status Tampilan", "Daftar/Form …", "Editor Normal / Dibuka dari Prompt / Tanpa H2", "Simulasi Galat".
- **Fitur kode yang tidak ada di Stitch**: kartu statistik Artikel (dipindah ke sini atas permintaan) — tetap dipertahankan, di restyle.

## Pertanyaan terbuka

1. **Ikon**: pakai SVG inline (±20 glyph, tanpa dependency) atau tampilkan tanpa ikon sama sekali?
2. **Preset tema**: pertahankan nama "Genteng/Emerald/Navy", atau ganti yang pertama jadi "Terracotta Editorial" agar sama dengan Stitch?
