"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCategory, updateCategory } from "@/app/admin/actions";
import { slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

export function CategoryForm({ category }: { category?: Category }) {
  const router = useRouter();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(!!category);
  const [description, setDescription] = useState(category?.description ?? "");
  const [seoTitle, setSeoTitle] = useState(category?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(
    category?.seo_description ?? ""
  );
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    setName(e.target.value);
    if (!slugEdited) setSlug(slugify(e.target.value));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fd = new FormData();
    fd.set("name", name);
    fd.set("slug", slug);
    fd.set("description", description);
    fd.set("seo_title", seoTitle);
    fd.set("seo_description", seoDescription);
    if (category) fd.set("id", category.id);

    startTransition(async () => {
      setError("");
      const fn = category ? updateCategory : createCategory;
      const res = await fn({ ok: false }, fd);
      if (res.ok) router.push("/admin/kategori");
      else setError(res.error || "Terjadi kesalahan.");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="admin-card max-w-2xl space-y-4 p-5">
      {error && (
        <p className="rounded-lg border border-admin-error-container bg-admin-error-container p-3 text-sm text-admin-error">{error}</p>
      )}
      <div>
        <label className="admin-label">Nama *</label>
        <input className="admin-input" value={name} onChange={handleNameChange} required />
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
      <div>
        <label className="admin-label">Deskripsi</label>
        <textarea
          className="admin-textarea"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div>
        <label className="admin-label">SEO Title</label>
        <input className="admin-input" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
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
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.push("/admin/kategori")}
          className="admin-btn-ghost"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isPending || !name}
          className="admin-btn"
        >
          {isPending ? "Menyimpan..." : category ? "Simpan Perubahan" : "Simpan"}
        </button>
      </div>
    </form>
  );
}