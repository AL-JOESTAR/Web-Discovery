import { PageForm } from "@/components/admin/page-form";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_HALAMAN } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default function AdminNewPagePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Halaman"
        subtitle="Halaman akan tersedia di /[slug]."
      />
      <GuideCard guide={GUIDE_HALAMAN} />
      <PageForm />
    </div>
  );
}
