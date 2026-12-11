"use client";
import { ImageUpload } from "@/components/admin/image-upload";
import type { GalleryImage } from "@/lib/types";

export function GalleryInput({
  value,
  onChange,
}: {
  value: GalleryImage[];
  onChange: (items: GalleryImage[]) => void;
}) {
  function updateItem(index: number, patch: Partial<GalleryImage>) {
    onChange(value.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-3">
      {value.map((item, index) => (
        <div key={index} className="rounded-xl border border-admin-outline-variant p-3">
          <ImageUpload
            value={item.url}
            onChange={(url) => updateItem(index, { url })}
            label={`Gambar ${index + 1}`}
            onAltAutoFill={(alt) => updateItem(index, { alt })}
          />
          <input
            className="admin-input mt-2 text-xs"
            value={item.alt ?? ""}
            onChange={(e) => updateItem(index, { alt: e.target.value })}
            placeholder="Alt text untuk gambar ini (opsional)"
          />
          <button
            type="button"
            className="mt-2 min-h-11 text-xs font-medium text-admin-error hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
            onClick={() => removeItem(index)}
          >
            Hapus gambar ini
          </button>
        </div>
      ))}
      {value.length === 0 && (
        <p className="rounded-lg bg-admin-surface-low p-3 text-sm text-admin-on-surface-variant">
          Belum ada gambar galeri. Tambahkan untuk tampilan template Hero /
          Majalah.
        </p>
      )}
      <button
        type="button"
        className="admin-btn-ghost w-full text-xs"
        onClick={() => onChange([...value, { url: "", alt: "" }])}
      >
        + Tambah Gambar
      </button>
    </div>
  );
}