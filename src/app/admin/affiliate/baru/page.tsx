import { AffiliateForm } from "@/components/admin/affiliate-form";
import { getAffiliateKategoriOptions } from "@/lib/admin-db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

// Pola sama dengan /admin/artikel/baru: searchParams di-await di dalam
// Promise.all (layout /admin sudah `instant = false`, jadi tanpa Suspense).
// Nilai ?url= hanya defaultValue kolom URL — tanpa simpan/submit otomatis.
function readPrefillUrl(raw: string | string[] | undefined): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
  } catch {
    return "";
  }
  return trimmed;
}

export default async function AdminNewAffiliatePage({
  searchParams,
}: {
  searchParams: Promise<{ url?: string }>;
}) {
  const [{ url }, kategoriOptions] = await Promise.all([
    searchParams,
    getAffiliateKategoriOptions(),
  ]);
  const prefillUrl = readPrefillUrl(url);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Link Afiliasi"
        subtitle="Link ini akan tersedia untuk dipilih di halaman Prompt."
      />
      <AffiliateForm kategoriOptions={kategoriOptions} prefillUrl={prefillUrl} />
    </div>
  );
}
