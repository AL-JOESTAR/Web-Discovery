import { notFound } from "next/navigation";
import { getCategoryById } from "@/lib/admin-db";
import { CategoryForm } from "@/components/admin/category-form";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_KATEGORI } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminEditCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const category = await getCategoryById(id);
  if (!category) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader title="Edit Kategori" />
      <GuideCard guide={GUIDE_KATEGORI} />
      <CategoryForm category={category} />
    </div>
  );
}
