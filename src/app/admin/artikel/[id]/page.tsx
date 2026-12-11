import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleById,
  getAllCategories,
  getSiteSettingsAdmin,
} from "@/lib/admin-db";
import { ArticleForm } from "@/components/admin/article-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminEditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [article, categories, settings] = await Promise.all([
    getArticleById(id),
    getAllCategories(),
    getSiteSettingsAdmin(),
  ]);
  if (!article) notFound();

  const siteName = (settings?.name as string) ?? "";
  const siteDomain = (settings?.domain as string) ?? "";

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <AdminPageHeader
        title="Edit Artikel"
        subtitle={`/${article.slug}`}
        action={
          <Link href="/admin/artikel" className="admin-btn-quiet">
            ← Kembali
          </Link>
        }
      />
      <ArticleForm
        article={article}
        categories={categories}
        siteName={siteName}
        siteDomain={siteDomain}
      />
    </div>
  );
}
