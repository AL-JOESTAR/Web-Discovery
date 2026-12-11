import Link from "next/link";
import type { GscSitemap } from "@/lib/gsc";
import {
  GSC_RANGES,
  getGscSitemaps,
  getGscSeries,
  getGscTopPages,
  getGscTopQueries,
  hasGscEnv,
  resolveProperty,
  resolveRange,
  type GscRangeId,
} from "@/lib/gsc-data";
import { RangePicker } from "./range-picker";
import { RefreshButton } from "./refresh-button";
import { TimeseriesChart } from "./timeseries-chart";
import { GscTables } from "./tables";
import {
  fmtDateLong,
  fmtDateShort,
  fmtInt,
  fmtPct,
  fmtPos,
} from "./format";
import { Icon } from "@/components/admin/icons";
import { EmptyState } from "@/components/admin/empty-state";
import { StatusBadge } from "@/components/admin/status-badge";

const SUBTITLE =
  "Laporan performa pencarian organik Google untuk laras.id.";

const WRAP = "mx-auto flex w-full max-w-6xl flex-col gap-6";

function PageHeader({
  subtitle,
  children,
}: {
  subtitle: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold text-admin-on-surface md:text-2xl">
          Search Console
        </h1>
        <p className="mt-1 text-sm text-admin-on-surface-variant">{subtitle}</p>
      </div>
      {children}
    </header>
  );
}

/** Panduan statis — markup saja, tanpa state. */
function GuideDetails() {
  return (
    <details className="admin-card overflow-hidden">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 bg-admin-surface-low px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-admin-on-surface">
          <Icon name="help" className="h-5 w-5 text-admin-accent" />
          Panduan Membaca Laporan
        </span>
        <Icon
          name="chevron"
          className="h-5 w-5 text-admin-on-surface-variant"
        />
      </summary>
      <ol className="flex list-decimal flex-col gap-1 border-t border-admin-outline-variant p-4 pl-10 text-sm text-admin-on-surface">
        <li>
          Pilih rentang waktu untuk membandingkan performa terhadap periode
          sebelumnya.
        </li>
        <li>
          Untuk Posisi rata-rata, angka lebih kecil berarti peringkat lebih
          tinggi di hasil Google.
        </li>
        <li>
          Gunakan daftar Query Teratas sebagai inspirasi topik artikel atau
          optimasi tautan afiliasi.
        </li>
      </ol>
    </details>
  );
}

export async function GscSection({ range }: { range?: string }) {
  const active = GSC_RANGES.some((r) => r.id === range)
    ? (range as GscRangeId)
    : "28d";

  if (!hasGscEnv) return <SetupCard />;

  const period = resolveRange(active);

  const propertyResult = await resolveProperty();
  if (!propertyResult.ok) return <ErrorCard message={propertyResult.message} />;

  const property = propertyResult.value;
  if (!property) return <NoPropertyCard />;

  const [seriesResult, queriesResult, pagesResult, sitemapsResult] =
    await Promise.all([
      getGscSeries(property, period),
      getGscTopQueries(property, period),
      getGscTopPages(property, period),
      getGscSitemaps(property),
    ]);

  if (!seriesResult.ok) return <ErrorCard message={seriesResult.message} />;
  if (!queriesResult.ok) return <ErrorCard message={queriesResult.message} />;
  if (!pagesResult.ok) return <ErrorCard message={pagesResult.message} />;
  if (!sitemapsResult.ok) return <ErrorCard message={sitemapsResult.message} />;

  const series = seriesResult.value;
  const queries = queriesResult.value;
  const pages = pagesResult.value;
  const sitemaps = sitemapsResult.value;
  const empty = series.totals.impressions === 0;

  return (
    <section aria-label="Search Console" className={WRAP}>
      <PageHeader subtitle={SUBTITLE}>
        <RefreshButton />
      </PageHeader>

      <GuideDetails />

      <section aria-label="Filter rentang waktu" className="flex flex-col gap-2">
        <RangePicker active={active} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-[18px] text-admin-on-surface-variant">
          <span className="tabular-nums">
            Periode: {fmtDateLong(series.start)} – {fmtDateLong(series.end)}
          </span>
          <span aria-hidden>•</span>
          <span>Properti: {property}</span>
        </div>
      </section>

      {empty && (
        <>
          <EmptyState
            icon={<Icon name="search-off" className="h-6 w-6" />}
            title="Tidak ada impression pada rentang ini"
            description="Google belum mencatat tayangan pencarian untuk periode ini. Coba pilih rentang yang lebih panjang, atau periksa kembali status indeks sitemap."
            action={
              <Link href="/admin/dashboard?range=28d" className="admin-btn">
                Lihat Rentang 28 Hari
              </Link>
            }
          />
          <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
            Data Search Console biasanya tertinggal 2–3 hari.
          </p>
        </>
      )}

      {!empty && (
        <>
          <section
            aria-label="Ringkasan metrik"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {buildKpis(series.totals, series.previous).map((kpi) => (
              <article
                key={kpi.label}
                className="flex flex-col gap-2 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-4"
              >
                <span className="text-xs font-medium text-admin-on-surface-variant">
                  {kpi.label}
                </span>
                <p className="text-2xl font-semibold tabular-nums text-admin-on-surface">
                  {kpi.value}
                </p>
                <span
                  className={`inline-flex items-center gap-1 self-start rounded-full px-2 py-1 text-xs font-medium tabular-nums ${
                    kpi.good === null
                      ? "bg-admin-surface-low text-admin-on-surface-variant"
                      : kpi.good
                        ? "bg-admin-success-container text-admin-on-success-container"
                        : "bg-admin-error-container text-admin-on-error-container"
                  }`}
                >
                  {kpi.good !== null && (
                    <Icon
                      name={kpi.up ? "arrow-up" : "arrow-down"}
                      className="h-3.5 w-3.5"
                    />
                  )}
                  {kpi.delta}
                </span>
              </article>
            ))}
          </section>

          <section
            aria-label="Grafik tren Klik dan Impression"
            className="flex flex-col gap-4 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-admin-on-surface">
                Tren Klik &amp; Impression
              </h2>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="inline-block h-0.5 w-4 bg-admin-accent"
                  />
                  <span className="text-xs font-medium text-admin-on-surface">
                    Klik
                  </span>
                </span>
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className="inline-block h-0.5 w-4 border-b-2 border-dashed border-admin-on-surface-variant"
                  />
                  <span className="text-xs font-medium text-admin-on-surface-variant">
                    Impression
                  </span>
                </span>
              </div>
            </div>
            <TimeseriesChart points={series.points} />
            <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
              Angka perubahan dibanding periode sebelumnya yang sama panjang.
            </p>
          </section>

          <GscTables queries={queries} pages={pages} />

          <section
            aria-label="Status Sitemap"
            className="flex flex-col gap-4 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-base font-semibold text-admin-on-surface">
                  Sitemap
                </h2>
                {sitemaps.length > 0 && (
                  <StatusBadge kind="publish" label="Terkirim" />
                )}
              </div>
              {sitemaps.length === 0 ? (
                <p className="text-sm text-admin-on-surface-variant">
                  Belum ada sitemap terdaftar di properti ini.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {sitemaps.map((sm) => (
                    <li
                      key={sm.path}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span
                        className="min-w-0 truncate text-sm text-admin-on-surface"
                        title={sm.path}
                      >
                        {sm.path}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="text-[13px] tabular-nums text-admin-on-surface-variant">
                          {sitemapStats(sm)}
                        </span>
                        {Number(sm.errors ?? 0) > 0 && (
                          <StatusBadge
                            kind="error"
                            label={`${sm.errors} error`}
                          />
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
            Data Google Search Console biasanya tertinggal 2–3 hari dan masih
            bisa berubah (status akhir). Klik “Perbarui data” untuk mengambil
            yang terbaru sekarang.
          </p>
        </>
      )}
    </section>
  );
}

type Kpi = {
  label: string;
  value: string;
  delta: string;
  /** Arah angka (panah), bukan baik/buruk — warna memakai `good`. */
  up: boolean;
  good: boolean | null;
};

function buildKpis(
  current: { clicks: number; impressions: number; ctr: number; position: number },
  previous: { clicks: number; impressions: number; ctr: number; position: number }
): Kpi[] {
  const pct = (now: number, before: number): number | null =>
    before > 0 ? ((now - before) / before) * 100 : null;

  const delta = (
    value: number | null,
    suffix: string,
    betterWhenDown: boolean
  ): { delta: string; up: boolean; good: boolean | null } => {
    if (value === null || value === 0)
      return { delta: "—", up: true, good: null };
    const up = value > 0;
    const good = betterWhenDown ? !up : up;
    const sign = up ? "+" : "−";
    const amount = Math.abs(value).toFixed(1).replace(".", ",");
    return {
      delta: betterWhenDown
        ? `${sign}${amount} ${good ? "(membaik)" : "(memburuk)"}`
        : `${sign}${amount}${suffix} vs periode lalu`,
      up,
      good,
    };
  };

  const clickDelta = pct(current.clicks, previous.clicks);
  const impDelta = pct(current.impressions, previous.impressions);
  const ctrDelta = pct(current.ctr, previous.ctr);
  const posDelta =
    previous.position > 0 ? current.position - previous.position : null;

  return [
    {
      label: "Klik",
      value: fmtInt(current.clicks),
      ...delta(clickDelta, "%", false),
    },
    {
      label: "Impression",
      value: fmtInt(current.impressions),
      ...delta(impDelta, "%", false),
    },
    {
      label: "CTR",
      value: fmtPct(current.ctr),
      ...delta(ctrDelta, "%", false),
    },
    {
      label: "Posisi rata-rata",
      value: fmtPos(current.position),
      ...delta(posDelta, "", true),
    },
  ];
}

function sitemapStats(sm: GscSitemap): string {
  const content = sm.contents?.[0];
  const submitted = Number(content?.submitted ?? 0);
  const indexed = Number(content?.indexed ?? 0);
  const parts = [
    submitted > 0 ? `${fmtInt(indexed)} / ${fmtInt(submitted)} terindeks` : "",
    sm.lastSubmitted
      ? `dikirim ${fmtDateShort(sm.lastSubmitted.slice(0, 10))}`
      : "",
    Number(sm.warnings ?? 0) > 0 ? `${sm.warnings} peringatan` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

function NoPropertyCard() {
  return (
    <section aria-label="Search Console" className={WRAP}>
      <PageHeader subtitle={SUBTITLE}>
        <RefreshButton />
      </PageHeader>
      <section className="flex flex-col items-center gap-4 rounded-xl border border-admin-outline-variant bg-admin-surface-card px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-admin-warning-container text-admin-on-warning-container">
          <Icon name="domain-off" className="h-6 w-6" />
        </span>
        <h2 className="text-lg font-semibold text-admin-on-surface">
          Belum ada properti Search Console yang cocok
        </h2>
        <p className="max-w-lg text-sm text-admin-on-surface-variant">
          Token OAuth sudah terisi, tetapi tidak ada properti yang bisa
          diaksesnya. Tambahkan properti domain di Google Search Console atau
          periksa alamat situs di Pengaturan.
        </p>
        <ol className="flex max-w-lg flex-col gap-1 text-left text-sm text-admin-on-surface-variant">
          <li>
            1. Pastikan akun Google yang memberi token adalah owner properti di
            Search Console → Settings → Users and property owners.
          </li>
          <li>
            2. Kalau propertinya punya beberapa, isi{" "}
            <code className="rounded bg-admin-surface-low px-1 py-0.5 text-xs text-admin-on-surface">
              GSC_PROPERTY
            </code>{" "}
            di{" "}
            <code className="rounded bg-admin-surface-low px-1 py-0.5 text-xs text-admin-on-surface">
              .env.local
            </code>{" "}
            dengan{" "}
            <code className="rounded bg-admin-surface-low px-1 py-0.5 text-xs text-admin-on-surface">
              sc-domain:domain.com
            </code>{" "}
            atau URL prefix-nya, lalu restart.
          </li>
        </ol>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link href="/admin/settings" className="admin-btn">
            Buka Pengaturan
          </Link>
          <Link href="/admin/dashboard" className="admin-btn-ghost">
            Periksa Ulang Properti
          </Link>
        </div>
      </section>
    </section>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <section aria-label="Search Console" className={WRAP}>
      <PageHeader subtitle={SUBTITLE}>
        <RefreshButton />
      </PageHeader>
      <section className="flex flex-col gap-4 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-6">
        <div className="flex flex-col gap-3 border-b border-admin-outline-variant pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge kind="error" label="Error" />
            <h2 className="text-lg font-semibold text-admin-on-surface">
              Gagal Memuat Data Search Console
            </h2>
          </div>
          <RefreshButton label="Coba Lagi" />
        </div>
        <p
          role="alert"
          className="rounded-lg border border-admin-error bg-admin-error-container p-4 text-sm text-admin-on-error-container"
        >
          {message}
        </p>
        <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
          Kalau errornya berkaitan izin, pastikan akun Google yang memberi token
          adalah owner properti. Kalau errornya token, jalankan ulang{" "}
          <code className="rounded bg-admin-surface-low px-1">
            scripts/gsc-auth.mjs
          </code>
          . Untuk error kuota, tunggu beberapa menit lalu klik “Perbarui data”.
        </p>
      </section>
    </section>
  );
}

function SetupCard() {
  return (
    <section aria-label="Search Console" className={WRAP}>
      <PageHeader subtitle="Hubungkan akun Google Search Console untuk melihat laporan performa organik." />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-6 lg:col-span-8">
          <div className="flex items-center gap-2 border-b border-admin-outline-variant pb-4">
            <Icon name="key" className="h-5 w-5 text-admin-accent" />
            <h2 className="text-lg font-semibold text-admin-on-surface">
              Panduan Pengaturan Google OAuth
            </h2>
          </div>
          <ol className="flex list-decimal flex-col gap-4 pl-6 text-sm text-admin-on-surface">
            <li>
              <span className="font-semibold">Aktifkan Search Console API</span>
              <p className="mt-1 text-admin-on-surface-variant">
                Di Google Cloud Console → APIs &amp; Services → Library, cari
                “Google Search Console API”, lalu klik Enable.
              </p>
            </li>
            <li>
              <span className="font-semibold">
                Siapkan OAuth consent screen
              </span>
              <p className="mt-1 text-admin-on-surface-variant">
                Google Auth platform → Branding isi nama app dan email kontak →
                Data Access tambahkan scope{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  webmasters.readonly
                </code>{" "}
                → Audience pilih User type <strong>External</strong>, lalu
                tambahkan akun Google Anda sebagai test user.
              </p>
            </li>
            <li>
              <span className="font-semibold">
                Publish app, lalu buat OAuth client
              </span>
              <p className="mt-1 text-admin-on-surface-variant">
                Klik <strong>Publish app</strong> di Audience. Selama app masih
                berstatus Testing, refresh token hangus setelah 7 hari. Setelah
                itu Clients → Create client → tipe <strong>Desktop app</strong>,
                dan salin Client ID serta Client Secret-nya.
              </p>
            </li>
            <li>
              <span className="font-semibold">
                Isi{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  .env.local
                </code>
              </span>
              <pre className="mt-2 overflow-x-auto rounded-lg border border-admin-outline-variant bg-admin-surface-low p-3 text-xs">
                <code>{`GSC_OAUTH_CLIENT_ID=...
GSC_OAUTH_CLIENT_SECRET=...
# opsional, kalau auto-detect salah:
# GSC_PROPERTY=sc-domain:domainanda.com`}</code>
              </pre>
              <p className="mt-1 text-admin-on-surface-variant">
                <code className="rounded bg-admin-surface-low px-1">
                  GSC_PROPERTY
                </code>{" "}
                bisa diisi{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  sc-domain:domain.com
                </code>{" "}
                atau URL prefix seperti{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  https://domain.com/
                </code>{" "}
                (ikut trailing slash-nya). Kalau kosong, properti dipilih otomatis
                dari{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  SITE_URL
                </code>
                .
              </p>
            </li>
            <li>
              <span className="font-semibold">Ambil refresh token</span>
              <pre className="mt-2 overflow-x-auto rounded-lg border border-admin-outline-variant bg-admin-surface-low p-3 text-xs">
                <code>node scripts/gsc-auth.mjs</code>
              </pre>
              <p className="mt-1 text-admin-on-surface-variant">
                Browser terbuka → klik Allow → script mencetak satu baris{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  GSC_REFRESH_TOKEN
                </code>
                , tempel ke{" "}
                <code className="rounded bg-admin-surface-low px-1">
                  .env.local
                </code>
                .
              </p>
            </li>
            <li>
              <span className="font-semibold">Restart server</span>
              <p className="mt-1 text-admin-on-surface-variant">
                Env hanya dibaca saat proses mulai. Setelah itu muat ulang
                halaman ini.
              </p>
            </li>
          </ol>
        </section>
        <aside className="flex flex-col gap-2 rounded-xl border border-admin-outline-variant bg-admin-info-container p-6 text-admin-on-info-container lg:col-span-4">
          <div className="flex items-center gap-2">
            <Icon name="info" className="h-5 w-5" />
            <h2 className="text-base font-semibold">
              Kenapa OAuth bukan akun layanan?
            </h2>
          </div>
          <p className="text-sm">
            Bug di UI Search Console membuat penambahan user berbasis akun
            layanan gagal dengan “email not found”. OAuth memakai akun Google
            biasa Anda sebagai owner, jadi izinnya ikut properti — tidak ada
            file kunci yang perlu disimpan atau ditulis balik ke Google.
          </p>
          <p className="text-[13px] leading-[18px]">
            Nilai OAuth tidak ikut ter-commit karena{" "}
            <code className="rounded bg-admin-surface-card/60 px-1">.env*</code>{" "}
            masuk{" "}
            <code className="rounded bg-admin-surface-card/60 px-1">
              .gitignore
            </code>
            .
          </p>
        </aside>
      </div>
    </section>
  );
}
