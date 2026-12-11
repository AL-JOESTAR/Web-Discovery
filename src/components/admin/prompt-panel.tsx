"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  buildArticlePrompt,
  DEFAULT_PROMPT_TEMPLATE,
  type Affiliate,
} from "@/lib/prompt-template";
import { Icon } from "@/components/admin/icons";

const LS_TEMPLATE_KEY = "fashion.prompt-template";

const STEPS = [
  {
    title: "Tentukan topik & produk afiliasi",
    body: "Isi topik artikel pada kolom kiri dan pilih produk relevan dari daftar link afiliasi.",
  },
  {
    title: "Salin prompt siap pakai",
    body: 'Klik tombol "Salin Prompt" untuk menyalin seluruh instruksi beserta daftar produk.',
  },
  {
    title: "Buat draf di AI pilihan Anda",
    body: "Tempel prompt ke asisten penulisan untuk menghasilkan kerangka dan isi artikel.",
  },
  {
    title: "Lanjutkan ke Form Artikel",
    body: 'Klik "Buka Form Artikel" untuk mengisi judul otomatis, menyunting teks, dan memeriksa skor SEO.',
  },
];

export function PromptPanel({
  initialTopic = "",
  savedAffiliates = [],
}: {
  initialTopic?: string;
  savedAffiliates?: Affiliate[];
}) {
  const [topic, setTopic] = useState(initialTopic);
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [kategoriFilter, setKategoriFilter] = useState("");
  const [template, setTemplate] = useState(DEFAULT_PROMPT_TEMPLATE);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const t = localStorage.getItem(LS_TEMPLATE_KEY);
        if (t) setTemplate(t);
      } catch {}
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(LS_TEMPLATE_KEY, template);
    } catch {}
  }, [template, hydrated]);

  const finalPrompt = useMemo(
    () =>
      buildArticlePrompt({
        template,
        topik: topic,
        affiliates,
      }),
    [template, topic, affiliates]
  );

  const kategoriOptions = useMemo(
    () =>
      [
        ...new Set(
          savedAffiliates
            .map((a) => a.kategori?.trim())
            .filter((k): k is string => !!k)
        ),
      ].sort((a, b) => a.localeCompare(b)),
    [savedAffiliates]
  );

  const availableOptions = useMemo(
    () =>
      savedAffiliates.filter(
        (a) =>
          a.nama.trim() &&
          a.url.trim() &&
          !affiliates.some(
            (s) => s.url === a.url || s.nama.toLowerCase() === a.nama.toLowerCase()
          ) &&
          (!kategoriFilter ||
            (a.kategori ?? "").trim().toLowerCase() ===
              kategoriFilter.toLowerCase())
      ),
    [savedAffiliates, affiliates, kategoriFilter]
  );

  function addSelected(url: string) {
    const found = savedAffiliates.find((a) => a.url === url);
    if (!found) return;
    setAffiliates((prev) =>
      prev.some(
        (s) =>
          s.url === found.url ||
          s.nama.toLowerCase() === found.nama.toLowerCase()
      )
        ? prev
        : [
            ...prev,
            { nama: found.nama, url: found.url, kategori: found.kategori },
          ]
    );
  }

  function removeAffiliate(index: number) {
    setAffiliates((prev) => prev.filter((_, i) => i !== index));
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  const topicQuery = topic.trim()
    ? `?topik=${encodeURIComponent(topic.trim())}`
    : "";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      {/* KIRI: input */}
      <div className="flex flex-col gap-4">
        <section className="admin-card flex flex-col gap-2 p-4">
          <label
            htmlFor="prompt-topic"
            className="text-base font-semibold text-admin-on-surface"
          >
            Topik
          </label>
          <input
            id="prompt-topic"
            className="admin-input"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Contoh: cara memilih celana cargo hitam untuk pria"
          />
          <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
            Topik akan otomatis mengisi bagian {`{{topik}}`} pada prompt dan
            judul di editor.
          </p>
        </section>

        <section className="admin-card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-admin-on-surface">
              Link Afiliasi{" "}
              <span className="font-normal text-admin-on-surface-variant">
                (opsional)
              </span>
            </h2>
            <Link
              href="/admin/affiliate"
              className="text-xs font-medium text-admin-accent hover:text-admin-accent-hover"
            >
              Kelola daftar →
            </Link>
          </div>
          <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
            Pilih dari daftar tersimpan. Kosongkan jika belum ada.
          </p>

          {availableOptions.length === 0 ? (
            <p className="rounded-lg bg-admin-surface-low p-3 text-sm text-admin-on-surface-variant">
              {savedAffiliates.length === 0
                ? "Belum ada link afiliasi tersimpan."
                : "Semua link tersimpan sudah terpilih."}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {kategoriOptions.length > 0 && (
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-medium text-admin-on-surface-variant">
                    Filter Kategori
                  </span>
                  <select
                    className="admin-select"
                    value={kategoriFilter}
                    onChange={(e) => setKategoriFilter(e.target.value)}
                  >
                    <option value="">Semua kategori</option>
                    {kategoriOptions.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-admin-on-surface-variant">
                  Tambah Produk
                </span>
                <select
                  name="affiliate-select"
                  className="admin-select"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) addSelected(e.target.value);
                  }}
                >
                  <option value="">
                    {kategoriFilter
                      ? `Pilih link kategori "${kategoriFilter}"...`
                      : "Pilih link afiliasi..."}
                  </option>
                  {availableOptions.map((a) => (
                    <option key={a.url} value={a.url}>
                      {a.nama}
                      {a.kategori ? ` (${a.kategori})` : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-admin-on-surface-variant">
              Produk Terpilih ({affiliates.length})
            </span>
            {affiliates.length === 0 ? (
              <p className="rounded-lg bg-admin-surface-low p-3 text-sm text-admin-on-surface-variant">
                Belum ada link afiliasi terpilih.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {affiliates.map((a, i) => (
                  <li
                    key={`${a.url}-${i}`}
                    className="flex items-center justify-between gap-3 rounded-lg border border-admin-outline-variant bg-admin-surface-low p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-admin-on-surface">
                        {a.nama}
                      </p>
                      <p className="truncate text-[13px] leading-[18px] text-admin-on-surface">
                        {[a.kategori, a.url].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] border border-admin-outline-variant bg-admin-surface-card text-admin-error transition-colors duration-150 hover:bg-admin-error-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
                      onClick={() => removeAffiliate(i)}
                      aria-label={`Hapus ${a.nama}`}
                    >
                      <Icon name="close" className="h-5 w-5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="admin-card flex flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="prompt-template"
              className="text-base font-semibold text-admin-on-surface"
            >
              Template Prompt
            </label>
            <button
              type="button"
              className="min-h-11 px-2 text-xs font-medium text-admin-accent transition-colors duration-150 hover:text-admin-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-admin-accent"
              onClick={() => setTemplate(DEFAULT_PROMPT_TEMPLATE)}
            >
              Reset ke bawaan
            </button>
          </div>
          <textarea
            id="prompt-template"
            className="admin-textarea h-64 font-mono text-[13px] leading-[18px]"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
          />
          <p className="flex items-center gap-1.5 text-[13px] leading-[18px] text-admin-on-surface-variant">
            <Icon name="check" className="h-4 w-4" />
            Bisa diedit; tersimpan otomatis di browser.
          </p>
        </section>
      </div>

      {/* KANAN: hasil + aksi */}
      <div className="flex flex-col gap-4">
        <section className="admin-card flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-admin-on-surface">
              Prompt Siap Pakai
            </h2>
            <div className="flex items-center gap-2">
              {copied && (
                <span
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-full border border-admin-outline-variant bg-admin-success-container px-3 py-1 text-xs font-medium text-admin-on-success-container"
                >
                  <Icon name="check-circle" className="h-3.5 w-3.5" />
                  Tersalin ✓
                </span>
              )}
              <span className="rounded-full border border-admin-outline-variant bg-admin-surface-low px-3 py-1 text-xs font-medium text-admin-on-surface">
                Otomatis
              </span>
            </div>
          </div>
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-admin-inverse-surface p-4 text-[13px] leading-[18px] text-admin-on-inverse-surface select-all">
            {finalPrompt.trim() || (
              <span className="text-admin-on-surface-variant">
                Isi topik dulu untuk membangun prompt.
              </span>
            )}
          </pre>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="admin-btn-ghost flex-1"
              onClick={copyPrompt}
              disabled={!topic.trim()}
            >
              <Icon name="copy" className="h-5 w-5" />
              {copied ? "Tersalin!" : "Salin Prompt"}
            </button>
            <Link
              className="admin-btn flex-1"
              href={`/admin/artikel/baru${topicQuery}`}
            >
              <Icon name="edit" className="h-5 w-5" />
              Buka Form Artikel
            </Link>
          </div>
          {copyError && (
            <p className="text-xs text-admin-error">
              Gagal menyalin otomatis — blok &amp; salin manual dari kotak
              prompt di atas.
            </p>
          )}
        </section>

        <section className="admin-card flex flex-col gap-3 p-4">
          <h2 className="text-base font-semibold text-admin-on-surface">
            Langkah Penggunaan
          </h2>
          <ol className="flex flex-col gap-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="flex items-start gap-3">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-admin-accent-container text-xs font-medium tabular-nums text-admin-on-accent-container">
                  {i + 1}
                </span>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold text-admin-on-surface">
                    {step.title}
                  </p>
                  <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
