import { notFound } from "next/navigation";
import {
  getAffiliateLinkById,
  getAffiliateKategoriOptions,
} from "@/lib/admin-db";
import { AffiliateForm } from "@/components/admin/affiliate-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminEditAffiliatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [link, kategoriOptions] = await Promise.all([
    getAffiliateLinkById(id),
    getAffiliateKategoriOptions(),
  ]);
  if (!link) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Edit Link Afiliasi"
        subtitle="Perbarui nama, URL, atau kategori link afiliasi."
      />
      <AffiliateForm link={link} kategoriOptions={kategoriOptions} />
    </div>
  );
}
