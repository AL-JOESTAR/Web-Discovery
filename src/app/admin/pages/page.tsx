import Link from "next/link";
import { getAllPages } from "@/lib/admin-db";
import { DeleteButton } from "@/components/admin/delete-button";
import { GuideCard } from "@/components/admin/guide-card";
import { GUIDE_HALAMAN } from "@/lib/guides";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";
import { Icon } from "@/components/admin/icons";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

export default async function AdminPagesPage() {
  const pages = await getAllPages();

  return (
    <div className={WRAP}>
      <AdminPageHeader
        title="Halaman"
        subtitle="Halaman statis seperti Tentang, Kontak, dll."
        action={
          <Link href="/admin/pages/baru" className="admin-btn">
            <Icon name="add" className="h-5 w-5" />
            Tambah Halaman
          </Link>
        }
      />

      <GuideCard guide={GUIDE_HALAMAN} defaultOpen />

      {pages.length === 0 ? (
        <EmptyState
          icon={<Icon name="description" className="h-6 w-6" />}
          title="Belum ada halaman"
          description="Buat halaman statis pertama seperti Tentang atau Kontak."
          action={
            <Link href="/admin/pages/baru" className="admin-btn">
              Tambah Halaman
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
                  Judul
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 text-xs font-medium text-admin-on-surface sm:table-cell"
                >
                  Slug
                </th>
                <th
                  scope="col"
                  className="hidden px-4 py-3 text-xs font-medium text-admin-on-surface sm:table-cell"
                >
                  Status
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
              {pages.map((page) => (
                <tr
                  key={page.id}
                  className="transition-colors duration-150 hover:bg-admin-surface-low"
                >
                  <td className="px-4 py-3 font-semibold text-admin-on-surface">
                    {page.title}
                  </td>
                  <td className="hidden px-4 py-3 text-[13px] leading-[18px] text-admin-on-surface-variant sm:table-cell">
                    /{page.slug}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <StatusBadge
                      kind={page.published ? "publish" : "draft"}
                      label={page.published ? "Publish" : "Unpublish"}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/pages/${page.id}`}
                        className="admin-btn-xs"
                      >
                        Edit
                      </Link>
                      <DeleteButton id={page.id} kind="page" />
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
