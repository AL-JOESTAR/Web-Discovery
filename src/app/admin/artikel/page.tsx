import Link from "next/link";
import { countTable, getAllArticles } from "@/lib/admin-db";
import { formatDateShort } from "@/lib/utils";
import { DeleteButton } from "@/components/admin/delete-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTable } from "@/components/admin/admin-table";
import { EmptyState } from "@/components/admin/empty-state";
import { KpiCard } from "@/components/admin/kpi-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { Icon } from "@/components/admin/icons";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

export default async function AdminArticlesPage() {
  const [articles, categoryCount, pageCount] = await Promise.all([
    getAllArticles(),
    countTable("categories"),
    countTable("pages"),
  ]);
  const published = articles.filter((a) => a.status === "published").length;
  const drafts = articles.length - published;

  return (
    <div className={WRAP}>
      <AdminPageHeader
        title="Artikel"
        subtitle={`${articles.length} artikel tersimpan`}
        action={
          <Link href="/admin/artikel/baru" className="admin-btn">
            <Icon name="add" className="h-5 w-5" />
            Tulis Artikel
          </Link>
        }
      />

      <section
        aria-label="Ringkasan konten"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <KpiCard
          label="Artikel Terpublish"
          value={published}
          icon={
            <Icon name="check-circle" className="h-5 w-5 text-admin-success" />
          }
        />
        <KpiCard
          label="Draft"
          value={drafts}
          icon={
            <Icon name="edit-note" className="h-5 w-5 text-admin-warning" />
          }
        />
        <KpiCard
          label="Kategori"
          value={categoryCount}
          href="/admin/kategori"
          icon={
            <Icon
              name="sell"
              className="h-5 w-5 text-admin-on-surface-variant"
            />
          }
        />
        <KpiCard
          label="Halaman"
          value={pageCount}
          href="/admin/pages"
          icon={
            <Icon
              name="description"
              className="h-5 w-5 text-admin-on-surface-variant"
            />
          }
        />
      </section>

      {articles.length === 0 ? (
        <EmptyState
          icon={<Icon name="article" className="h-6 w-6" />}
          title="Belum ada artikel yang ditulis"
          description="Mulai publikasikan panduan gaya uniseks atau ulasan produk afiliasi pertama Anda di Laras."
          action={
            <Link href="/admin/artikel/baru" className="admin-btn">
              Tulis Artikel Pertama
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop: tabel */}
          <div className="hidden md:block">
            <AdminTable>
              <table className="w-full border-collapse text-left">
                <thead className="bg-admin-surface-low border-b border-admin-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Judul
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Kategori
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-3 text-xs font-medium text-admin-on-surface"
                    >
                      Tanggal
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-admin-on-surface"
                    >
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-outline-variant">
                  {articles.map((article) => (
                    <tr
                      key={article.id}
                      className="transition-colors duration-150 hover:bg-admin-surface-low"
                    >
                      <td className="px-4 py-3">
                        <p className="text-sm font-semibold text-admin-on-surface">
                          {article.title}
                        </p>
                        <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
                          /{article.slug}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-[13px] leading-[18px] text-admin-on-surface">
                        {article.category?.name || "—"}
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge
                          kind={
                            article.status === "published"
                              ? "publish"
                              : "draft"
                          }
                          label={
                            article.status === "published" ? "Publish" : "Draft"
                          }
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-[13px] leading-[18px] tabular-nums text-admin-on-surface-variant">
                        {formatDateShort(article.created_at)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link
                            href={`/admin/artikel/${article.id}`}
                            className="admin-btn-xs"
                          >
                            Edit
                          </Link>
                          <DeleteButton id={article.id} kind="article" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </AdminTable>
          </div>

          {/* Mobile: daftar kartu */}
          <div className="flex flex-col gap-3 md:hidden">
            {articles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col gap-3 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    kind={
                      article.status === "published" ? "publish" : "draft"
                    }
                    label={
                      article.status === "published" ? "Publish" : "Draft"
                    }
                  />
                  <span className="text-[13px] leading-[18px] tabular-nums text-admin-on-surface-variant">
                    {formatDateShort(article.created_at)}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-admin-on-surface">
                    {article.title}
                  </h2>
                  <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
                    /{article.slug}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-admin-outline-variant pt-3">
                  <span className="text-xs font-medium text-admin-on-surface">
                    {article.category?.name || "—"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/artikel/${article.id}`}
                      className="admin-btn-xs"
                    >
                      Edit
                    </Link>
                    <DeleteButton id={article.id} kind="article" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
