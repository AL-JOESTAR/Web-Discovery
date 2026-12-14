import { AffiliateForm } from "@/components/admin/affiliate-form";
import { getAffiliateKategoriOptions } from "@/lib/admin-db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

// Pola sama dengan /admin/artikel/baru: searchParams di-await di dalam
// Promise.all (layout /admin sudah `instant = false`, jadi tanpa Suspense).
// Semua nilai query hanya menjadi defaultValue kolom — tanpa simpan/submit
// otomatis. Nilai tidak valid diabaikan (kolom kosong), tidak pernah
// dirender sebagai HTML mentah.

type Raw = string | string[] | undefined;

function first(raw: Raw): string {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return typeof v === "string" ? v.trim() : "";
}

/** http/https saja, maks 2048 — dipakai untuk ?url= dan ?gambar=. */
function readHttpUrl(raw: Raw): string {
  const value = first(raw);
  if (!value || value.length > 2048) return "";
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
  } catch {
    return "";
  }
  return value;
}

function readNama(raw: Raw): string {
  const value = first(raw);
  if (!value) return "";
  return value.slice(0, 200);
}

function readHarga(raw: Raw): string {
  const value = first(raw);
  if (!value) return "";
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? String(n) : "";
}

function readRating(raw: Raw): string {
  const value = first(raw);
  if (!value) return "";
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 5 ? String(n) : "";
}

function readRatingCount(raw: Raw): string {
  const value = first(raw);
  if (!value || !/^\d+$/.test(value)) return "";
  const n = Number(value);
  return Number.isSafeInteger(n) ? String(n) : "";
}

export default async function AdminNewAffiliatePage({
  searchParams,
}: {
  searchParams: Promise<{
    url?: string;
    nama?: string;
    harga?: string;
    rating?: string;
    rating_count?: string;
    gambar?: string;
  }>;
}) {
  const [query, kategoriOptions] = await Promise.all([
    searchParams,
    getAffiliateKategoriOptions(),
  ]);
  const prefill = {
    url: readHttpUrl(query.url),
    nama: readNama(query.nama),
    harga: readHarga(query.harga),
    rating: readRating(query.rating),
    ratingCount: readRatingCount(query.rating_count),
    gambar: readHttpUrl(query.gambar),
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Link Afiliasi"
        subtitle="Link ini akan tersedia untuk dipilih di halaman Prompt."
      />
      <AffiliateForm kategoriOptions={kategoriOptions} prefill={prefill} />
    </div>
  );
}
