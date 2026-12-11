import { cacheLife, cacheTag } from "next/cache";
import { TAGS, getSiteUrl } from "@/lib/config";
import {
  listSitemaps,
  listSites,
  queryAnalytics,
  type GscSitemap,
} from "@/lib/gsc";

const PT = "America/Los_Angeles";
const DAY_MS = 86_400_000;

export const hasGscEnv = !!(
  process.env.GSC_OAUTH_CLIENT_ID &&
  process.env.GSC_OAUTH_CLIENT_SECRET &&
  process.env.GSC_REFRESH_TOKEN
);

export const GSC_RANGES = [
  { id: "7d", days: 7, label: "7 hari" },
  { id: "28d", days: 28, label: "28 hari" },
  { id: "90d", days: 90, label: "90 hari" },
  { id: "365d", days: 365, label: "1 tahun" },
] as const;

export type GscRangeId = (typeof GSC_RANGES)[number]["id"];

export type GscRange = { start: string; end: string; days: number };

export type GscPoint = {
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscTotals = {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscSeries = {
  start: string;
  end: string;
  points: GscPoint[];
  totals: GscTotals;
  previous: GscTotals;
};

export type GscKeyRow = {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

/**
 * Hasil fetcher berbentuk result, bukan exception: pesan error asli harus dibaca
 * DI DALAM scope "use cache". Error yang melewati batas cache diganti Next.js
 * production dengan teks generik, sehingga pesan 403/429 hilang sebelum sampai
 * ke halaman.
 *
 * shortcut: kegagalan ikut ter-cache sampai cacheLife habis (1 jam); tombol
 * "Perbarui data" memakai updateTag untuk menghapusnya lebih awal.
 */
export type GscResult<T> = { ok: true; value: T } | { ok: false; message: string };

function toFailure(error: unknown): GscResult<never> {
  return {
    ok: false,
    message:
      error instanceof Error && error.message
        ? error.message
        : "Terjadi kesalahan tidak terduga saat mengambil data.",
  };
}

// Tanggal GSC dihitung dalam zona PT (UTC-7/8). Perlakukan string sebagai
// tanggal murni lewat Date.UTC supaya penjumlahan hari bebas DST.
function dayNumber(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / DAY_MS;
}

function fromDayNumber(n: number): string {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}

function addDays(iso: string, delta: number): string {
  return fromDayNumber(dayNumber(iso) + delta);
}

function todayPt(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: PT });
}

export function resolveRange(rangeParam: string | undefined): GscRange {
  const preset =
    GSC_RANGES.find((r) => r.id === rangeParam) ?? GSC_RANGES[1];
  const end = todayPt();
  return { start: addDays(end, -(preset.days - 1)), end, days: preset.days };
}

function normalizeProperty(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

function hostOf(value: string): string {
  return value
    .replace(/^sc-domain:/, "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/.*$/, "")
    .toLowerCase();
}

export async function resolveProperty(): Promise<GscResult<string | null>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gsc);

  try {
    const explicit = process.env.GSC_PROPERTY?.trim();
    // Dipakai apa adanya: properti URL-prefix disimpan GSC dengan trailing slash.
    if (explicit) return { ok: true, value: explicit };

    const sites = await listSites();
    if (sites.length === 0) return { ok: true, value: null };

    const target = normalizeProperty(getSiteUrl());
    const exact = sites.find((s) => normalizeProperty(s.siteUrl) === target);
    if (exact) return { ok: true, value: exact.siteUrl };

    // Cocokkan hostname saja supaya sc-domain: dan URL-prefix saling menemukan.
    const targetHost = hostOf(target);
    const byHost = sites.find((s) => hostOf(s.siteUrl) === targetHost);
    if (byHost) return { ok: true, value: byHost.siteUrl };

    return { ok: true, value: sites[0].siteUrl };
  } catch (error) {
    return toFailure(error);
  }
}

function emptyTotals(): GscTotals {
  return { clicks: 0, impressions: 0, ctr: 0, position: 0 };
}

function sumTotals(rows: GscPoint[]): GscTotals {
  let clicks = 0;
  let impressions = 0;
  let weighted = 0;
  for (const row of rows) {
    clicks += row.clicks;
    impressions += row.impressions;
    weighted += row.position * row.impressions;
  }
  if (impressions === 0) return emptyTotals();
  return {
    clicks,
    impressions,
    ctr: clicks / impressions,
    position: weighted / impressions,
  };
}

/**
 * Satu query `dimensions:["DATE"]` yang membentang dari periode sebelumnya
 * sampai akhir periode aktif. Dari satu query ini kita dapat deret waktu untuk
 * chart, total periode aktif, dan total periode pembanding untuk delta.
 */
export async function getGscSeries(
  property: string,
  range: GscRange
): Promise<GscResult<GscSeries>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gsc);

  try {
    const previousStart = addDays(range.start, -range.days);
    const rows = await queryAnalytics(property, {
      startDate: previousStart,
      endDate: range.end,
      dimensions: ["DATE"],
      rowLimit: range.days * 2 + 10,
    });

    const byDate = new Map<string, GscPoint>();
    for (const row of rows) {
      const date = row.keys[0];
      if (!date) continue;
      byDate.set(date, {
        date,
        clicks: row.clicks,
        impressions: row.impressions,
        ctr: row.ctr,
        position: row.position,
      });
    }

    // Hari tanpa data tidak dikembalikan API — wajib diisi nol agar chart tidak
    // melompat dan delta tidak salah.
    const zero = (date: string): GscPoint => ({
      date,
      clicks: 0,
      impressions: 0,
      ctr: 0,
      position: 0,
    });
    const points: GscPoint[] = [];
    const previous: GscPoint[] = [];
    for (let i = 0; i < range.days; i++) {
      const date = addDays(range.start, i);
      points.push(byDate.get(date) ?? zero(date));
      previous.push(byDate.get(addDays(previousStart, i)) ?? zero(""));
    }

    return {
      ok: true,
      value: {
        start: range.start,
        end: range.end,
        totals: sumTotals(points),
        previous: sumTotals(previous),
        points,
      },
    };
  } catch (error) {
    return toFailure(error);
  }
}

export async function getGscTopQueries(
  property: string,
  range: GscRange,
  limit = 100
): Promise<GscResult<GscKeyRow[]>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gsc);

  try {
    const rows = await queryAnalytics(property, {
      startDate: range.start,
      endDate: range.end,
      dimensions: ["QUERY"],
      rowLimit: limit,
    });
    return { ok: true, value: toKeyRows(rows) };
  } catch (error) {
    return toFailure(error);
  }
}

export async function getGscTopPages(
  property: string,
  range: GscRange,
  limit = 100
): Promise<GscResult<GscKeyRow[]>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gsc);

  try {
    const rows = await queryAnalytics(property, {
      startDate: range.start,
      endDate: range.end,
      dimensions: ["PAGE"],
      rowLimit: limit,
    });
    return { ok: true, value: toKeyRows(rows) };
  } catch (error) {
    return toFailure(error);
  }
}

function toKeyRows(
  rows: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[]
): GscKeyRow[] {
  return rows.map((row) => ({
    key: row.keys[0] ?? "",
    clicks: row.clicks,
    impressions: row.impressions,
    ctr: row.ctr,
    position: row.position,
  }));
}

export async function getGscSitemaps(
  property: string
): Promise<GscResult<GscSitemap[]>> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.gsc);

  try {
    return { ok: true, value: await listSitemaps(property) };
  } catch (error) {
    return toFailure(error);
  }
}
