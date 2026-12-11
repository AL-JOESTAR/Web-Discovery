import { getSiteSettingsAdmin } from "@/lib/admin-db";
import { SettingsForm } from "@/components/admin/settings-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { Icon } from "@/components/admin/icons";
import type { SiteSettings } from "@/lib/types";

export default async function AdminSettingsPage() {
  const raw = await getSiteSettingsAdmin();
  const initial: SiteSettings | null = raw
    ? { site: raw as SiteSettings["site"] }
    : null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <AdminPageHeader
        title="Pengaturan"
        subtitle="Konfigurasi website, SEO global, dan landing page."
      />

      {!initial && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-admin-outline-variant bg-admin-warning-container p-4 text-sm text-admin-on-warning-container"
        >
          <Icon name="error" className="mt-0.5 h-5 w-5 shrink-0" />
          <p>
            Belum ada pengaturan tersimpan. Isi form ini lalu simpan — landing
            page akan otomatis menggunakan default.
          </p>
        </div>
      )}

      <SettingsForm initial={initial} />
    </div>
  );
}
