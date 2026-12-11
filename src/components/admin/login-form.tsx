"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "@/components/admin/icons";

export function LoginForm({
  redirectTo,
  urlError,
}: {
  redirectTo: string;
  urlError?: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }
    let safe = "/admin/dashboard";
    if (redirectTo.startsWith("/admin/") && !redirectTo.startsWith("//")) {
      safe = redirectTo;
    }
    router.push(safe);
  }

  const showAlert = urlError === "unauthorized" || Boolean(error);

  return (
    <section
      aria-labelledby="login-heading"
      className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-8"
    >
      <header className="flex flex-col gap-1">
        <span className="font-serif text-xl font-bold text-admin-on-surface">
          Fashion Admin
        </span>
        <h1
          id="login-heading"
          className="mt-2 text-lg font-semibold text-admin-on-surface"
        >
          Masuk ke Panel CMS
        </h1>
        <p className="text-sm text-admin-on-surface-variant">
          Kelola artikel editorial, prompt, dan tautan afiliasi Laras.
        </p>
      </header>

      {showAlert && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-admin-error bg-admin-error-container p-3 text-admin-on-error-container"
        >
          <Icon name="error" className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Akses Ditolak</p>
            <p className="text-xs">
              {urlError === "unauthorized" && !error
                ? "Email belum terdaftar sebagai admin. Daftarkan email ini dulu di tabel admins."
                : error}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="login-email"
            className="text-sm font-medium text-admin-on-surface"
          >
            Email Admin
          </label>
          <div className="relative">
            <Icon
              name="mail"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-on-surface-variant"
            />
            <input
              id="login-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="nama@laras.id"
              className="admin-input min-h-11 pl-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <p className="text-xs text-admin-on-surface-variant">
            Gunakan email resmi tim redaksi Laras.
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="login-password"
            className="text-sm font-medium text-admin-on-surface"
          >
            Kata Sandi
          </label>
          <div className="relative">
            <Icon
              name="lock"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-admin-on-surface-variant"
            />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              className="admin-input min-h-11 pl-10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="admin-btn w-full"
        >
          {loading ? "Masuk..." : "Masuk"}
        </button>
      </form>
    </section>
  );
}
