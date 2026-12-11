import { notFound } from "next/navigation";
import { getPageById } from "@/lib/admin-db";
import { PageForm } from "@/components/admin/page-form";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_HALAMAN } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const page = await getPageById(id);
  if (!page) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader title="Edit Halaman" subtitle={`/${page.slug}`} />
      <GuideCard guide={GUIDE_HALAMAN} />
      <PageForm page={page} />
    </div>
  );
}
