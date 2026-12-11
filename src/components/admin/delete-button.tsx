"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteArticle, deleteAffiliateLink, deleteCategory, deletePage, deleteNote } from "@/app/admin/actions";

type Kind = "article" | "category" | "page" | "affiliate" | "note";

export function DeleteButton({
  id,
  kind = "article",
  confirmText = "Hapus data ini?",
}: {
  id: string;
  kind?: Kind;
  confirmText?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function handleDelete() {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    startTransition(async () => {
      const fn =
        kind === "article"
          ? deleteArticle
          : kind === "category"
            ? deleteCategory
            : kind === "affiliate"
              ? deleteAffiliateLink
              : kind === "note"
                ? deleteNote
                : deletePage;
      const res = await fn(id);
      if (res.ok) router.refresh();
    });
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleDelete}
      className={
        confirming
          ? "inline-flex min-h-11 items-center justify-center rounded-[6px] border border-admin-error bg-admin-error px-3 py-1.5 text-xs font-medium text-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent focus-visible:ring-offset-2 md:min-h-9"
          : "admin-btn-danger"
      }
    >
      {isPending
        ? "Menghapus..."
        : confirming
          ? confirmText
          : "Hapus"}
    </button>
  );
}