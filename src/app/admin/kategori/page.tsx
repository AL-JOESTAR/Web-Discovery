import Link from "next/link";
import { getAllCategories } from "@/lib/admin-db";
import { DeleteButton } from "@/components/admin/delete-button";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_KATEGORI } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Icon } from "@/components/admin/icons";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

export default async function AdminCategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div className={WRAP}>
      <AdminPageHeader
        title="Kategori"
        subtitle={`${categories.length} kategori aktif untuk mengelompokkan artikel blog`}
        action={
          <Link href="/admin/kategori/baru" className="admin-btn">
            <Icon name="add" className="h-5 w-5" />
            Tambah Kategori
          </Link>
        }
      />

      <GuideCard guide={GUIDE_KATEGORI} defaultOpen />

      {categories.length === 0 ? (
        <EmptyState
          icon={<Icon name="sell" className="h-6 w-6" />}
          title="Belum ada kategori"
          description="Buat kategori pertama untuk mengelompokkan artikel blog."
          action={
            <Link href="/admin/kategori/baru" className="admin-btn">
              Tambah Kategori
            </Link>
          }
        />
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-admin-surface-low border-b border-admin-outline-variant">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-medium text-admin-on-surface"
                >
                  Kategori
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 text-xs font-medium text-admin-on-surface sm:table-cell"
                >
                  Slug
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 text-xs font-medium text-admin-on-surface md:table-cell"
                >
                  Deskripsi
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
              {categories.map((category) => (
                <tr
                  key={category.id}
                  className="transition-colors duration-150 hover:bg-admin-surface-low"
                >
                  <td className="px-4 py-3 font-semibold text-admin-on-surface">
                    {category.name}
                  </td>
                  <td className="hidden px-4 py-3 text-[13px] leading-[18px] text-admin-on-surface-variant sm:table-cell">
                    /kategori/{category.slug}
                  </td>
                  <td className="hidden max-w-xs truncate px-4 py-3 text-[13px] leading-[18px] text-admin-on-surface-variant md:table-cell">
                    {category.description || "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/kategori/${category.id}`}
                        className="admin-btn-xs"
                      >
                        Edit
                      </Link>
                      <DeleteButton id={category.id} kind="category" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
