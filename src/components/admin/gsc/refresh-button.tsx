"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { refreshGsc } from "@/app/admin/actions";

export function RefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await refreshGsc();
          router.refresh();
        })
      }
      className="btn-ghost text-xs"
    >
      {pending ? "Memperbarui…" : "Perbarui data"}
    </button>
  );
}
