import { PromptPanel } from "@/components/admin/prompt-panel";
import { getAllAffiliateLinks } from "@/lib/admin-db";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminPromptPage({
  searchParams,
}: {
  searchParams: Promise<{ topik?: string }>;
}) {
  const [{ topik }, savedAffiliates] = await Promise.all([
    searchParams,
    getAllAffiliateLinks(),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
      <AdminPageHeader
        title="Buat Artikel dari Prompt"
        subtitle="Bangun prompt SEO lengkap untuk topik fashion, lengkap dengan
          link afiliasi opsional."
      />
      <PromptPanel initialTopic={topik} savedAffiliates={savedAffiliates} />
    </div>
  );
}
