import Link from "next/link";
import { getAllNotes } from "@/lib/admin-db";
import { formatDate } from "@/lib/utils";
import { DeleteButton } from "@/components/admin/delete-button";
import { PinButton } from "@/components/admin/pin-button";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { Icon } from "@/components/admin/icons";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

export default async function AdminNotesPage() {
  const notes = await getAllNotes();

  return (
    <div className={WRAP}>
      <AdminPageHeader
        title="Catatan"
        subtitle={`${notes.length} catatan tersimpan. Dibagikan ke semua admin.`}
        action={
          <Link href="/admin/catatan/baru" className="admin-btn">
            <Icon name="add" className="h-5 w-5" />
            Tambah Catatan
          </Link>
        }
      />

      {notes.length === 0 ? (
        <EmptyState
          icon={<Icon name="edit-note" className="h-6 w-6" />}
          title="Belum ada catatan"
          description="Catatan yang dibuat di sini dibagikan ke semua admin."
          action={
            <Link href="/admin/catatan/baru" className="admin-btn">
              Tambah Catatan Pertama
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((note) => (
            <div
              key={note.id}
              className="admin-card flex flex-col p-4 transition-colors duration-150 hover:border-admin-outline"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="min-w-0 break-words text-base font-semibold text-admin-on-surface">
                  {note.title}
                </h2>
                <PinButton id={note.id} pinned={note.pinned} />
              </div>
              {note.content && (
                <p className="mt-2 line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed text-admin-on-surface-variant">
                  {note.content}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-admin-outline-variant pt-3">
                <span className="text-xs tabular-nums text-admin-on-surface-variant">
                  Diperbarui {formatDate(note.updated_at)}
                </span>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/catatan/${note.id}`}
                    className="admin-btn-xs"
                  >
                    Edit
                  </Link>
                  <DeleteButton
                    id={note.id}
                    kind="note"
                    confirmText="Hapus catatan ini?"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
