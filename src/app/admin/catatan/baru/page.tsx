import { NoteForm } from "@/components/admin/note-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default function AdminNewNotePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader
        title="Tambah Catatan"
        subtitle="Catatan internal yang terlihat oleh semua admin."
      />
      <NoteForm />
    </div>
  );
}
