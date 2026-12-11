import Link from "next/link";
import {
  getAllAffiliateLinks,
  getAffiliateKategoriOptions,
} from "@/lib/admin-db";
import { AffiliateTable } from "@/components/admin/affiliate-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Icon } from "@/components/admin/icons";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

export default async function AdminAffiliatePage() {
  const [links, kategoriOptions] = await Promise.all([
    getAllAffiliateLinks(),
    getAffiliateKategoriOptions(),
  ]);

  return (
    <div className={WRAP}>
      <AdminPageHeader
        title="Link Afiliasi"
        subtitle={`${links.length} link tersimpan. Dipakai saat membangun prompt di halaman Prompt.`}
        action={
          <Link href="/admin/affiliate/baru" className="admin-btn">
            <Icon name="add" className="h-5 w-5" />
            Tambah Link
          </Link>
        }
      />

      {links.length === 0 ? (
        <EmptyState
          icon={<Icon name="link" className="h-6 w-6" />}
          title="Belum ada link afiliasi"
          description="Simpan link produk afiliasi agar bisa dipilih otomatis saat menyusun prompt di halaman Prompt."
          action={
            <Link href="/admin/affiliate/baru" className="admin-btn">
              Tambah Link Pertama
            </Link>
          }
        />
      ) : (
        <AffiliateTable links={links} kategoriOptions={kategoriOptions} />
      )}
    </div>
  );
}
