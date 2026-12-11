"use client";
import { useTransition } from "react";
import { logout } from "@/app/admin/actions";
import { Icon } from "@/components/admin/icons";

export function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      await logout();
    });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className="admin-btn-ghost w-full"
    >
      <Icon name="logout" className="h-5 w-5" />
      {isPending ? "Keluar..." : "Keluar"}
    </button>
  );
}
