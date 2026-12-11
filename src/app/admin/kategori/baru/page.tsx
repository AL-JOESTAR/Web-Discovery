import { CategoryForm } from "@/components/admin/category-form";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_KATEGORI } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default function AdminNewCategoryPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Kategori"
        subtitle="Kategori untuk mengelompokkan artikel."
      />
      <GuideCard guide={GUIDE_KATEGORI} />
      <CategoryForm />
    </div>
  );
}
