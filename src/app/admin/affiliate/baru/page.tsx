import { AffiliateForm } from "@/components/admin/affiliate-form";
import { getAffiliateKategoriOptions } from "@/lib/admin-db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminNewAffiliatePage() {
  const kategoriOptions = await getAffiliateKategoriOptions();
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Link Afiliasi"
        subtitle="Link ini akan tersedia untuk dipilih di halaman Prompt."
      />
      <AffiliateForm kategoriOptions={kategoriOptions} />
    </div>
  );
}
