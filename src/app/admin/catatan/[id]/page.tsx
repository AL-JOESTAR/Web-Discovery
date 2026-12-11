import { notFound } from "next/navigation";
import { getNoteById } from "@/lib/admin-db";
import { NoteForm } from "@/components/admin/note-form";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminEditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await getNoteById(id);
  if (!note) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <AdminPageHeader title="Edit Catatan" />
      <NoteForm note={note} />
    </div>
  );
}
