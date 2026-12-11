import { getAllCategories, getSiteSettingsAdmin } from "@/lib/admin-db";
import { slugify } from "@/lib/utils";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminNewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ topik?: string; topikArtistik?: string }>;
}) {
  const [{ topik, topikArtistik }, categories, settings] = await Promise.all([
    searchParams,
    getAllCategories(),
    getSiteSettingsAdmin(),
  ]);
  const topic = (topik ?? topikArtistik ?? "").trim();
  const prefillTitle = topic;
  const prefillSlug = topic ? slugify(topic) : "";
  const siteName = (settings?.name as string) ?? "";
  const siteDomain = (settings?.domain as string) ?? "";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <AdminPageHeader
        title="Tulis Artikel Baru"
        subtitle="Simpan sebagai draft atau langsung publish."
      />
      <ArticleForm
        categories={categories}
        prefillTitle={prefillTitle}
        prefillSlug={prefillSlug}
        siteName={siteName}
        siteDomain={siteDomain}
      />
    </div>
  );
}
