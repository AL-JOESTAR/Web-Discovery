"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createPage, updatePage } from "@/app/admin/actions";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { slugify } from "@/lib/utils";
import type { Page } from "@/lib/types";

export function PageForm({ page }: { page?: Page }) {
  const router = useRouter();
  const [title, setTitle] = useState(page?.title ?? "");
  const [slug, setSlug] = useState(page?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(!!page);
  const [published, setPublished] = useState(page?.published ?? true);
  const [seoTitle, setSeoTitle] = useState(page?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(
    page?.seo_description ?? ""
  );
  const [contentHtml, setContentHtml] = useState(page?.content_html ?? "");
  const [contentJson, setContentJson] = useState(
    page?.content_json ? JSON.stringify(page.content_json) : ""
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTitle(e.target.value);
    if (!slugEdited) setSlug(slugify(e.target.value));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("title", title);
    fd.set("slug", slug);
    fd.set("content_html", contentHtml);
    fd.set("content_json", contentJson);
    fd.set("published", String(published));
    fd.set("seo_title", seoTitle);
    fd.set("seo_description", seoDescription);
    if (page) fd.set("id", page.id);

    startTransition(async () => {
      setError("");
      const fn = page ? updatePage : createPage;
      const res = await fn({ ok: false }, fd);
      if (res.ok) router.push("/admin/pages");
      else setError(res.error || "Terjadi kesalahan.");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-5xl">
      {error && (
        <p className="rounded-lg border border-admin-error-container bg-admin-error-container p-3 text-sm text-admin-error">{error}</p>
      )}

      <div className="admin-card p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="admin-label">Judul *</label>
            <input
              className="admin-input"
              value={title}
              onChange={handleTitleChange}
              required
            />
          </div>
          <div>
            <label className="admin-label">Slug</label>
            <input
              className="admin-input"
              value={slug}
              onChange={(e) => {
                setSlug(e.target.value);
                setSlugEdited(true);
              }}
            />
          </div>
          <div className="flex items-end gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="accent-admin-accent"
              />
              <span className="text-sm text-admin-on-surface">Dipublikasikan</span>
            </label>
          </div>
        </div>
      </div>

      <div className="admin-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-admin-on-surface">Konten</h2>
        <RichTextEditor
          initialContent={page?.content_html ?? ""}
          onChangeHtml={setContentHtml}
          onChangeJson={setContentJson}
        />
      </div>

      <div className="admin-card p-5">
        <h2 className="mb-3 text-sm font-semibold text-admin-on-surface">
          SEO (opsional)
        </h2>
        <div className="grid gap-4">
          <div>
            <label className="admin-label">SEO Title</label>
            <input
              className="admin-input"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              placeholder={title}
            />
          </div>
          <div>
            <label className="admin-label">SEO Description</label>
            <textarea
              className="admin-textarea"
              rows={2}
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={() => router.push("/admin/pages")}
          className="admin-btn-ghost"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isPending || !title}
          className="admin-btn"
        >
          {isPending ? "Menyimpan..." : page ? "Simpan Perubahan" : "Simpan"}
        </button>
      </div>
    </form>
  );
}