"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { refreshGsc } from "@/app/admin/actions";
import { Icon } from "@/components/admin/icons";

export function RefreshButton({ label = "Perbarui data" }: { label?: string }) {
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
      className="admin-btn w-full shrink-0 sm:w-auto"
    >
      <Icon name="refresh" className="h-5 w-5" />
      {pending ? "Memperbarui…" : label}
    </button>
  );
}
