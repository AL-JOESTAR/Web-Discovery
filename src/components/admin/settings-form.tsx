"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateSiteSettings } from "@/app/admin/actions";
import { ImageUpload } from "@/components/admin/image-upload";
import { ThemeEditor } from "@/components/admin/theme-editor";
import { Icon } from "@/components/admin/icons";
import { DEFAULT_LANDING, DEFAULT_THEME } from "@/lib/config";
import type { SiteSettings, LandingContent, ThemeSettings } from "@/lib/types";

type SiteConfig = SiteSettings["site"] & Record<string, unknown>;

const TABS = [
  { id: "seo", label: "Info Website & SEO", icon: "language" },
  { id: "sosmed", label: "Sosial Media", icon: "share" },
  { id: "theme", label: "Visual Theme", icon: "palette" },
  { id: "hero", label: "Landing – Hero", icon: "carousel" },
  { id: "tentang", label: "Landing – Tentang", icon: "info" },
  { id: "shop", label: "Landing – Halaman Shop", icon: "storefront" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function SettingsForm({ initial }: { initial: SiteSettings | null }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("seo");
  const [dirty, setDirty] = useState(false);
  const [settings, setSettings] = useState<SiteConfig>(
    (initial?.site as SiteConfig) ?? {
      name: "Fashion",
      tagline: "",
      description: "",
      domain: "",
      logo_url: null,
      og_image: null,
      keywords: "",
      socials: {},
    }
  );
  const [landing, setLanding] = useState<LandingContent>({
    ...DEFAULT_LANDING,
    ...(settings.landing as LandingContent | undefined),
  });
  const [theme, setTheme] = useState<ThemeSettings>(
    (settings.theme as ThemeSettings | undefined) ?? { ...DEFAULT_THEME }
  );
  const [error, setError] = useState("");
  const [ok, setOk] = useState(false);
  const [isPending, startTransition] = useTransition();

  const socials = (settings.socials ?? {}) as Record<string, string>;

  function setField(key: string, value: unknown) {
    setDirty(true);
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  function setSocial(key: string, value: string) {
    setDirty(true);
    setSettings((prev) => ({
      ...prev,
      socials: { ...((prev.socials as Record<string, string>) ?? {}), [key]: value },
    }));
  }

  function setHero(patch: Partial<LandingContent["hero"]>) {
    setDirty(true);
    setLanding((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
  }

  function setAbout(patch: Partial<LandingContent["about"]>) {
    setDirty(true);
    setLanding((prev) => ({ ...prev, about: { ...prev.about, ...patch } }));
  }

  function setShop(patch: Partial<NonNullable<LandingContent["shop"]>>) {
    setDirty(true);
    setLanding((prev) => ({
      ...prev,
      shop: { title: "", description: "", ...prev.shop, ...patch },
    }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("settings", JSON.stringify({ ...settings, landing, theme }));
    setOk(false);
    startTransition(async () => {
      const res = await updateSiteSettings({ ok: false }, fd);
      if (res.ok) {
        setOk(true);
        setDirty(false);
        router.refresh();
      } else {
        setError(res.error || "Gagal menyimpan.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl">
      {error && (
        <p className="mb-4 rounded-lg border border-admin-error-container bg-admin-error-container p-3 text-sm text-admin-error">
          {error}
        </p>
      )}
      {ok && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-admin-success-container bg-admin-success-container p-3 text-sm text-admin-on-success-container"
        >
          Pengaturan tersimpan. Website sudah di-update.
        </p>
      )}

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        {/* Navigasi bagian */}
        <nav
          aria-label="Bagian pengaturan"
          className="flex w-full shrink-0 gap-2 overflow-x-auto pb-1 lg:w-64 lg:flex-col lg:overflow-visible lg:pb-0"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "true" : undefined}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent ${
                tab === t.id
                  ? "bg-admin-accent-container text-admin-on-accent-container"
                  : "border border-admin-outline-variant bg-admin-surface-card text-admin-on-surface hover:bg-admin-surface-low"
              }`}
            >
              <Icon name={t.icon} className="h-5 w-5 shrink-0" />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Panel aktif */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <Fieldset title="Info Website & SEO Global" active={tab === "seo"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama Website">
                <input
                  className="admin-input"
                  value={settings.name ?? ""}
                  onChange={(e) => setField("name", e.target.value)}
                />
              </Field>
              <Field label="Tagline">
                <input
                  className="admin-input"
                  value={settings.tagline ?? ""}
                  onChange={(e) => setField("tagline", e.target.value)}
                />
              </Field>
              <Field label="Deskripsi (meta description)">
                <textarea
                  className="admin-textarea"
                  rows={3}
                  value={settings.description ?? ""}
                  onChange={(e) => setField("description", e.target.value)}
                />
              </Field>
              <Field label="Domain (mis. https://fashion.com)">
                <input
                  className="admin-input"
                  value={settings.domain ?? ""}
                  onChange={(e) => setField("domain", e.target.value)}
                  placeholder="https://fashion.com"
                />
              </Field>
              <Field label="Keywords (dipisah koma)">
                <input
                  className="admin-input"
                  value={settings.keywords ?? ""}
                  onChange={(e) => setField("keywords", e.target.value)}
                />
              </Field>
              <Field label="Logo">
                <ImageUpload
                  value={(settings.logo_url as string) ?? ""}
                  onChange={(url) => setField("logo_url", url)}
                />
              </Field>
              <Field label="OG Image (thumbnail sharing)">
                <ImageUpload
                  value={(settings.og_image as string) ?? ""}
                  onChange={(url) => setField("og_image", url)}
                />
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Sosial Media" active={tab === "sosmed"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Instagram">
                <input
                  className="admin-input"
                  value={socials.instagram ?? ""}
                  onChange={(e) => setSocial("instagram", e.target.value)}
                  placeholder="https://instagram.com/..."
                />
              </Field>
              <Field label="TikTok">
                <input
                  className="admin-input"
                  value={socials.tiktok ?? ""}
                  onChange={(e) => setSocial("tiktok", e.target.value)}
                  placeholder="https://tiktok.com/@..."
                />
              </Field>
              <Field label="YouTube">
                <input
                  className="admin-input"
                  value={socials.youtube ?? ""}
                  onChange={(e) => setSocial("youtube", e.target.value)}
                />
              </Field>
              <Field label="Facebook">
                <input
                  className="admin-input"
                  value={socials.facebook ?? ""}
                  onChange={(e) => setSocial("facebook", e.target.value)}
                />
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Visual Theme (Warna Website)" active={tab === "theme"}>
            <ThemeEditor
              value={theme}
              onChange={(v) => {
                setDirty(true);
                setTheme(v);
              }}
            />
            <p className="mt-3 text-xs text-admin-on-surface-variant">
              Warna ini dipakai di seluruh halaman publik (beranda, blog,
              kategori, dan artikel). Simpan agar permanen dan tampil untuk
              pengunjung.
            </p>
          </Fieldset>

          <Fieldset title="Landing Page — Hero" active={tab === "hero"}>
            <div className="grid gap-4">
              <Field label="Hero Title">
                <input
                  className="admin-input"
                  value={landing.hero.title}
                  onChange={(e) => setHero({ title: e.target.value })}
                />
              </Field>
              <Field label="Hero Subtitle">
                <textarea
                  className="admin-textarea"
                  rows={2}
                  value={landing.hero.subtitle}
                  onChange={(e) => setHero({ subtitle: e.target.value })}
                />
              </Field>
              <Field label="Hero Image">
                <ImageUpload
                  value={landing.hero.image ?? ""}
                  onChange={(url) => setHero({ image: url })}
                />
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Landing Page — Tentang" active={tab === "tentang"}>
            <div className="grid gap-4">
              <Field label="Judul (mis. Tentang Kami)">
                <input
                  className="admin-input"
                  value={landing.about.title}
                  onChange={(e) => setAbout({ title: e.target.value })}
                />
              </Field>
              <Field label="Konten">
                <textarea
                  className="admin-textarea"
                  rows={4}
                  value={landing.about.content}
                  onChange={(e) => setAbout({ content: e.target.value })}
                />
              </Field>
              <Field label="Gambar">
                <ImageUpload
                  value={landing.about.image ?? ""}
                  onChange={(url) => setAbout({ image: url })}
                  label="Upload Gambar Tentang"
                />
                <p className="mt-1.5 text-xs text-admin-on-surface-variant">
                  Jika kosong, tampil kotak placeholder berisi nama situs.
                </p>
              </Field>
            </div>
          </Fieldset>

          <Fieldset title="Landing Page — Halaman Shop" active={tab === "shop"}>
            <div className="grid gap-4">
              <Field label="Judul Halaman">
                <input
                  className="admin-input"
                  value={landing.shop?.title ?? ""}
                  onChange={(e) => setShop({ title: e.target.value })}
                />
              </Field>
              <Field label="Deskripsi">
                <textarea
                  className="admin-textarea"
                  rows={2}
                  value={landing.shop?.description ?? ""}
                  onChange={(e) => setShop({ description: e.target.value })}
                />
                <p className="mt-1.5 text-xs text-admin-on-surface-variant">
                  Dipakai sebagai judul &amp; deskripsi halaman /shop (tombol
                  &quot;Muat Semua Produk&quot; di beranda).
                </p>
              </Field>
            </div>
          </Fieldset>
        </div>
      </div>

      {/* Bar simpan menempel di bawah layar */}
      <div className="sticky bottom-14 z-20 mt-6 border-t border-admin-outline-variant bg-admin-surface-card px-1 py-3 lg:bottom-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 text-sm font-medium ${
              dirty ? "text-admin-warning" : "text-admin-on-surface-variant"
            }`}
          >
            <Icon name="edit" className="h-4 w-4" />
            {dirty ? "Pengaturan belum disimpan" : "Tidak ada perubahan"}
          </span>
          <button type="submit" disabled={isPending} className="admin-btn">
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </form>
  );
}

function Fieldset({
  title,
  active,
  children,
}: {
  title: string;
  active: boolean;
  children: React.ReactNode;
}) {
  if (!active) return null;
  return (
    <section className="admin-card flex flex-col gap-4 p-5">
      <h2 className="text-base font-semibold text-admin-on-surface">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}
