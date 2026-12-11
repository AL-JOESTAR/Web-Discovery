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
import { cn } from "@/lib/utils";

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
    <section aria-label="Search Console">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Search Console
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Performa organik dari Google Search Console.
          </p>
        </div>
        <RefreshButton />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <RangePicker active={active} />
        <p className="text-xs text-stone-500">
          {fmtDateLong(series.start)} – {fmtDateLong(series.end)} ·{" "}
          <span className="font-medium text-stone-700">{property}</span>
        </p>
      </div>

      {empty && (
        <p className="mt-4 rounded-xl border border-dashed border-stone-300 p-4 text-sm text-stone-500">
          Tidak ada impression pada rentang ini. Coba rentang yang lebih panjang,
          atau tunggu beberapa hari setelah artikel diterbitkan.
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {buildKpis(series.totals, series.previous).map((kpi) => (
          <div key={kpi.label} className="card p-4">
            <p className="text-xs font-medium text-stone-500">{kpi.label}</p>
            <p className="mt-1 text-3xl font-bold text-stone-900">{kpi.value}</p>
            <p className={cn("mt-1 text-xs", kpi.tone)}>{kpi.delta}</p>
          </div>
        ))}
      </div>

      <section className="card mt-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold text-stone-900">
            Klik &amp; impression harian
          </h2>
          <p className="text-xs text-stone-500">
            Angka perubahan dibanding periode sebelumnya yang sama panjang.
          </p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-0.5 w-4 rounded-full bg-[var(--accent)]"
            />
            Klik
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-0.5 w-4 rounded-full border-t-2 border-dashed border-[var(--muted)]"
            />
            Impression
          </span>
        </div>
        <div className="mt-2">
          <TimeseriesChart points={series.points} />
        </div>
      </section>

      <GscTables queries={queries} pages={pages} />

      <section className="card mt-6 p-4 sm:p-6">
        <h2 className="text-lg font-semibold text-stone-900">Sitemap</h2>
        {sitemaps.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
            Belum ada sitemap terdaftar di properti ini.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {sitemaps.map((sm) => (
              <li
                key={sm.path}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span
                  className="max-w-full truncate font-medium text-stone-900"
                  title={sm.path}
                >
                  {sm.path}
                </span>
                <span className="text-stone-500">{sitemapStats(sm)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-6 text-xs text-stone-500">
        Data Google Search Console biasanya tertinggal 2–3 hari dan masih bisa
        berubah (status akhir). Klik “Perbarui data” untuk mengambil yang terbaru
        sekarang.
      </p>
    </section>
  );
}

function buildKpis(
  current: { clicks: number; impressions: number; ctr: number; position: number },
  previous: { clicks: number; impressions: number; ctr: number; position: number }
) {
  const pct = (now: number, before: number): number | null =>
    before > 0 ? ((now - before) / before) * 100 : null;

  const delta = (
    value: number | null,
    suffix: string,
    betterWhenDown: boolean
  ) => {
    if (value === null || value === 0)
      return { delta: "—", tone: "text-stone-400" };
    const up = value > 0;
    const good = betterWhenDown ? !up : up;
    const arrow = up ? "↑" : "↓";
    const text = `${arrow} ${Math.abs(value).toFixed(1).replace(".", ",")}${suffix}`;
    return {
      delta: text,
      tone: good ? "text-foreground" : "text-warning",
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
    Number(sm.errors ?? 0) > 0 ? `${sm.errors} error` : "",
    Number(sm.warnings ?? 0) > 0 ? `${sm.warnings} warning` : "",
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" · ") : "—";
}

function NoPropertyCard() {
  return (
    <section aria-label="Search Console">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Search Console
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Performa organik dari Google Search Console.
          </p>
        </div>
      </div>
      <div className="card mt-6 p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Properti tidak ditemukan
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Token OAuth sudah terisi, tetapi tidak ada properti yang bisa
          diaksesnya.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-stone-600">
          <li>
            Pastikan akun Google yang memberi token adalah owner properti di
            Search Console → Settings → Users and property owners.
          </li>
          <li>
            Kalau properti punya beberapa, isi{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">
              GSC_PROPERTY
            </code>{" "}
            di{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">
              .env.local
            </code>{" "}
            dengan{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 text-xs">
              sc-domain:domain.com
            </code>{" "}
            atau URL prefix-nya, lalu restart.
          </li>
        </ol>
      </div>
    </section>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <section aria-label="Search Console">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Search Console
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Performa organik dari Google Search Console.
          </p>
        </div>
        <RefreshButton />
      </div>
      <div className="card mt-6 border-warning/50 p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Data gagal dimuat
        </h2>
        <p className="mt-2 text-sm text-stone-600">{message}</p>
        <p className="mt-4 text-xs text-stone-500">
          Kalau errornya berkaitan izin, pastikan akun Google yang memberi token
          adalah owner properti. Kalau errornya token, jalankan ulang{" "}
          <code className="rounded bg-stone-100 px-1">
            scripts/gsc-auth.mjs
          </code>
          . Untuk error kuota, tunggu beberapa menit lalu klik “Perbarui data”.
        </p>
      </div>
    </section>
  );
}

function SetupCard() {
  return (
    <section aria-label="Search Console">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-stone-900">
            Search Console
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Performa organik dari Google Search Console.
          </p>
        </div>
      </div>
      <div className="card mt-6 p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Belum terhubung
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          Blok ini memakai OAuth Google: izin diambil sekali, lalu server
          menukar refresh token-nya sendiri tiap kali — tidak ada login berkala.
        </p>

        <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm text-stone-700">
          <li>
            <span className="font-medium text-stone-900">
              Aktifkan Search Console API
            </span>
            <p className="mt-1 text-stone-600">
              Di Google Cloud Console → APIs &amp; Services → Library, cari
              “Google Search Console API”, lalu klik Enable.
            </p>
          </li>
          <li>
            <span className="font-medium text-stone-900">
              Siapkan OAuth consent screen
            </span>
            <p className="mt-1 text-stone-600">
              Google Auth platform → Branding isi nama app dan email kontak →
              Data Access tambahkan scope{" "}
              <code className="rounded bg-stone-100 px-1">
                webmasters.readonly
              </code>{" "}
              → Audience pilih User type <strong>External</strong>, lalu
              tambahkan akun Google Anda sebagai test user.
            </p>
          </li>
          <li>
            <span className="font-medium text-stone-900">
              Publish app, lalu buat OAuth client
            </span>
            <p className="mt-1 text-stone-600">
              Klik <strong>Publish app</strong> di Audience. Selama app masih
              berstatus Testing, refresh token hangus setelah 7 hari. Setelah itu
              Clients → Create client → tipe <strong>Desktop app</strong>, dan
              salin Client ID serta Client Secret-nya.
            </p>
          </li>
          <li>
            <span className="font-medium text-stone-900">
              Isi <code className="rounded bg-stone-100 px-1">.env.local</code>
            </span>
            <pre className="mt-2 overflow-x-auto rounded-control border border-line bg-stone-50 p-3 text-xs">
              <code>{`GSC_OAUTH_CLIENT_ID=...
GSC_OAUTH_CLIENT_SECRET=...
# opsional, kalau auto-detect salah:
# GSC_PROPERTY=sc-domain:domainanda.com`}</code>
            </pre>
            <p className="mt-1 text-stone-600">
              <code className="rounded bg-stone-100 px-1">GSC_PROPERTY</code>{" "}
              bisa diisi{" "}
              <code className="rounded bg-stone-100 px-1">
                sc-domain:domain.com
              </code>{" "}
              atau URL prefix seperti{" "}
              <code className="rounded bg-stone-100 px-1">
                https://domain.com/
              </code>{" "}
              (ikut trailing slash-nya). Kalau kosong, properti dipilih otomatis
              dari <code className="rounded bg-stone-100 px-1">SITE_URL</code>.
            </p>
          </li>
          <li>
            <span className="font-medium text-stone-900">
              Ambil refresh token
            </span>
            <pre className="mt-2 overflow-x-auto rounded-control border border-line bg-stone-50 p-3 text-xs">
              <code>node scripts/gsc-auth.mjs</code>
            </pre>
            <p className="mt-1 text-stone-600">
              Browser terbuka → klik Allow → script mencetak satu baris{" "}
              <code className="rounded bg-stone-100 px-1">
                GSC_REFRESH_TOKEN
              </code>
              , tempel ke{" "}
              <code className="rounded bg-stone-100 px-1">.env.local</code>.
            </p>
          </li>
          <li>
            <span className="font-medium text-stone-900">Restart server</span>
            <p className="mt-1 text-stone-600">
              Env hanya dibaca saat proses mulai. Setelah itu muat ulang halaman
              ini.
            </p>
          </li>
        </ol>

        <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600">
          <p className="font-medium text-stone-800">
            Kenapa OAuth, bukan akun layanan?
          </p>
          <p className="mt-1">
            Bug di UI Search Console membuat penambahan user berbasis akun
            layanan gagal dengan “email not found”. OAuth memakai akun Google
            biasa Anda sebagai owner, jadi izinnya ikut properti — tidak ada file
            kunci yang perlu disimpan atau ditulis balik ke Google. Nilai OAuth
            di atas tidak ikut ter-commit karena{" "}
            <code className="mx-1 rounded bg-stone-100 px-1">.env*</code> masuk{" "}
            <code className="mx-1 rounded bg-stone-100 px-1">.gitignore</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
