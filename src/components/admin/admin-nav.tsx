"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/admin/logout-button";
import { Icon, type IconName } from "@/components/admin/icons";

const NAV: { label: string; href: string; icon: IconName }[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "dashboard" },
  { label: "Artikel", href: "/admin/artikel", icon: "article" },
  { label: "Prompt", href: "/admin/prompt", icon: "terminal" },
  { label: "Link Afiliasi", href: "/admin/affiliate", icon: "link" },
  { label: "Kategori", href: "/admin/kategori", icon: "sell" },
  { label: "Halaman", href: "/admin/pages", icon: "description" },
  { label: "Catatan", href: "/admin/catatan", icon: "note" },
  { label: "Pengaturan", href: "/admin/settings", icon: "settings" },
];

const QUICK_NAV: { label: string; href: string; icon: IconName }[] = [
  { label: "Prompt", href: "/admin/prompt", icon: "terminal" },
  { label: "Artikel", href: "/admin/artikel", icon: "article" },
  { label: "Afiliasi", href: "/admin/affiliate", icon: "link" },
];

function isActive(href: string, pathname: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

const NAV_LINK =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150";

export function AdminNav({
  email,
  children,
}: {
  email: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-scope flex min-h-screen bg-admin-surface">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-admin-outline-variant bg-admin-surface-card md:flex">
        <div className="flex h-14 items-center border-b border-admin-outline-variant px-4">
          <Link
            href="/admin/dashboard"
            className="font-serif text-xl font-bold text-admin-on-surface"
          >
            Fashion Admin
          </Link>
        </div>
        <nav
          aria-label="Menu admin"
          className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
        >
          {NAV.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`${NAV_LINK} ${
                  active
                    ? "bg-admin-accent-container text-admin-on-accent-container"
                    : "text-admin-on-surface hover:bg-admin-surface-low"
                }`}
              >
                <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="flex flex-col gap-2 border-t border-admin-outline-variant p-4">
          <p className="truncate text-sm text-admin-on-surface-variant">
            {email}
          </p>
          <LogoutButton />
        </div>
      </aside>

      {/* Konten utama */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header mobile */}
        <header className="flex h-14 items-center gap-3 border-b border-admin-outline-variant bg-admin-surface-card px-4 md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-admin-outline-variant bg-admin-surface-card text-admin-on-surface transition-colors duration-150 hover:bg-admin-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
          >
            <Icon name="menu" />
          </button>
          <Link
            href="/admin/dashboard"
            className="font-serif text-xl font-bold text-admin-on-surface"
          >
            Fashion Admin
          </Link>
        </header>

        <main className="flex-1 overflow-auto p-4 pb-24 sm:p-6 md:pb-6">
          {children}
        </main>
      </div>

      {/* Bottom nav mobile */}
      <nav
        aria-label="Navigasi cepat seluler"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-admin-outline-variant bg-admin-surface-card md:hidden"
      >
        {QUICK_NAV.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 flex-col items-center justify-center gap-1 py-2 text-xs font-medium transition-colors duration-150 ${
                active
                  ? "text-admin-accent"
                  : "text-admin-on-surface-variant hover:text-admin-on-surface"
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-11 flex-col items-center justify-center gap-1 py-2 text-xs font-medium text-admin-accent"
        >
          <Icon name="menu" className="h-5 w-5" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Drawer mobile */}
      {open && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-admin-inverse-surface/40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-admin-surface-card">
            <div className="flex h-14 items-center justify-between border-b border-admin-outline-variant px-4">
              <span className="font-serif text-xl font-bold text-admin-on-surface">
                Fashion Admin
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-admin-on-surface-variant transition-colors duration-150 hover:bg-admin-surface-low hover:text-admin-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              >
                <Icon name="close" />
              </button>
            </div>
            <nav
              aria-label="Menu admin"
              className="flex flex-1 flex-col gap-1 overflow-y-auto p-3"
            >
              {NAV.map((item) => {
                const active = isActive(item.href, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`${NAV_LINK} ${
                      active
                        ? "bg-admin-accent-container text-admin-on-accent-container"
                        : "text-admin-on-surface hover:bg-admin-surface-low"
                    }`}
                  >
                    <Icon name={item.icon} className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="flex flex-col gap-2 border-t border-admin-outline-variant p-4">
              <p className="truncate text-sm text-admin-on-surface-variant">
                {email}
              </p>
              <LogoutButton />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
