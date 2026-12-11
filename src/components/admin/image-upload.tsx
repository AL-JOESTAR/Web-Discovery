"use client";
import { useRef, useState, useTransition } from "react";
import { uploadImage } from "@/app/admin/actions";
import { PexelsSearch } from "@/components/admin/pexels-search";

export function ImageUpload({
  value,
  onChange,
  label = "Gambar",
  onAltAutoFill,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  onAltAutoFill?: (alt: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const [mode, setMode] = useState<"upload" | "pexels">("upload");

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    startTransition(async () => {
      const res = await uploadImage(formData);
      if (res.ok && res.url) {
        onChange(res.url);
        if (inputRef.current) inputRef.current.value = "";
      } else {
        setError(res.error || "Gagal upload.");
      }
    });
  }

  function handlePexelsSelect(url: string, alt: string) {
    onChange(url);
    if (onAltAutoFill) onAltAutoFill(alt);
    setMode("upload");
  }

  const modeBtn = (active: boolean) =>
    `min-h-11 rounded-full px-3 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent ${
      active
        ? "bg-admin-accent text-white"
        : "bg-admin-surface-low text-admin-on-surface-variant hover:bg-admin-outline-variant"
    }`;

  return (
    <div>
      {value ? (
        <div className="flex flex-wrap items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview"
            className="h-20 w-32 rounded-lg border border-admin-outline-variant object-cover"
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => onChange("")}
            >
              Hapus
            </button>
            <button
              type="button"
              className="admin-btn-ghost"
              onClick={() => inputRef.current?.click()}
            >
              Ganti
            </button>
            <button
              type="button"
              className="min-h-11 px-1 text-xs font-medium text-admin-accent transition-colors duration-150 hover:text-admin-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              onClick={() => {
                onChange("");
                setMode("pexels");
              }}
            >
              Cari di Pexels
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-2 flex gap-1.5">
            <button
              type="button"
              onClick={() => setMode("upload")}
              className={modeBtn(mode === "upload")}
            >
              Upload File
            </button>
            <button
              type="button"
              onClick={() => setMode("pexels")}
              className={modeBtn(mode === "pexels")}
            >
              Cari di Pexels
            </button>
          </div>
          {mode === "upload" ? (
            <button
              type="button"
              className="flex min-h-24 w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-admin-outline-variant px-4 py-4 text-sm text-admin-on-surface-variant transition-colors duration-150 hover:border-admin-accent hover:text-admin-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              onClick={() => inputRef.current?.click()}
              disabled={isPending}
            >
              {isPending ? "Mengupload..." : `+ ${label}`}
            </button>
          ) : (
            <PexelsSearch onSelect={handlePexelsSelect} />
          )}
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
      {error && <p className="mt-1 text-xs text-admin-error">{error}</p>}
      <input
        type="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="atau tempel URL gambar..."
        className="admin-input mt-2 text-xs"
        readOnly={false}
      />
    </div>
  );
}
