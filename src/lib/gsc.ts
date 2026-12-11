// Search Console API: https://searchconsole.googleapis.com/webmasters/v3
// Refresh token diambil sekali lewat scripts/gsc-auth.mjs, lalu server
// menukarnya jadi access token sendiri — tidak ada login berkala.
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API_ROOT = "https://searchconsole.googleapis.com/webmasters/v3";

export class GscError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GscError";
    this.status = status;
  }
}

type OAuthConfig = {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
};

let cachedToken: { value: string; expiresAt: number } | null = null;

function getOAuthConfig(): OAuthConfig {
  const clientId = process.env.GSC_OAUTH_CLIENT_ID?.trim();
  const clientSecret = process.env.GSC_OAUTH_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GSC_REFRESH_TOKEN?.trim();
  if (!clientId || !clientSecret || !refreshToken) {
    throw new GscError(
      "GSC_OAUTH_CLIENT_ID / GSC_OAUTH_CLIENT_SECRET / GSC_REFRESH_TOKEN belum lengkap di .env.local.",
      400
    );
  }
  return { clientId, clientSecret, refreshToken };
}

async function getAccessToken(): Promise<string> {
  // Token berlaku 1 jam; simpan sampai 1 menit sebelum kedaluwarsa supaya satu
  // kunjungan halaman cukup satu permintaan token.
  if (cachedToken && cachedToken.expiresAt - Date.now() > 60_000) {
    return cachedToken.value;
  }
  const { clientId, clientSecret, refreshToken } = getOAuthConfig();

  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        scope: SCOPE,
      }),
      cache: "no-store",
    });
  } catch {
    throw new GscError("Tidak bisa menghubungi server token Google.", 0);
  }
  if (!res.ok) {
    const detail = await readErrorDetail(res);
    throw new GscError(
      `Gagal mendapatkan token Google (${res.status})${detail ? `: ${detail}` : ""}. ` +
        "Kalau refresh_token dicabut atau kedaluwarsa, jalankan ulang " +
        "scripts/gsc-auth.mjs lalu perbarui GSC_REFRESH_TOKEN.",
      res.status
    );
  }
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) {
    throw new GscError("Respons token Google tidak memuat access_token.", 502);
  }
  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

async function readErrorDetail(res: Response): Promise<string> {
  try {
    // API GSC memakai {error:{message}}; endpoint token memakai format RFC
    // {error:"invalid_grant", error_description:"..."}.
    const body = (await res.json()) as {
      error?: string | { message?: string };
      error_description?: string;
    };
    const err = body?.error;
    if (typeof err === "string") return body?.error_description ?? err;
    return err?.message ?? body?.error_description ?? "";
  } catch {
    return "";
  }
}

async function humanError(res: Response): Promise<string> {
  const detail = await readErrorDetail(res);
  if (res.status === 401 || res.status === 403) {
    return (
      `Akses ditolak (${res.status}). Pastikan akun Google yang memberi token ` +
      "adalah owner properti di Search Console, atau isi GSC_PROPERTY dengan " +
      `ID properti yang benar.${detail ? ` Detail: ${detail}` : ""}`
    );
  }
  if (res.status === 404) {
    return (
      "Properti Search Console tidak ditemukan atau tidak bisa diakses. " +
      `Periksa GSC_PROPERTY.${detail ? ` Detail: ${detail}` : ""}`
    );
  }
  if (res.status === 429) {
    return "Kuota Google Search Console API habis. Coba lagi beberapa saat lagi.";
  }
  return `Search Console API error (${res.status})${detail ? `: ${detail}` : ""}.`;
}

async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const token = await getAccessToken();
  let res: Response;
  try {
    res = await fetch(`${API_ROOT}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new GscError("Tidak bisa menghubungi Google Search Console API.", 0);
  }
  if (!res.ok) throw new GscError(await humanError(res), res.status);
  return res;
}

export type GscRow = {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscQueryBody = {
  startDate: string;
  endDate: string;
  dimensions?: string[];
  rowLimit?: number;
};

export async function queryAnalytics(
  siteUrl: string,
  body: GscQueryBody
): Promise<GscRow[]> {
  const res = await apiFetch(
    `/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: "POST",
      // type "web" = gabungan tab All; tidak termasuk Discover/Google News.
      body: JSON.stringify({ type: "web", ...body }),
    }
  );
  const data = (await res.json()) as { rows?: GscRow[] };
  return data.rows ?? [];
}

export type GscSite = { siteUrl: string; permissionLevel: string };

export async function listSites(): Promise<GscSite[]> {
  const res = await apiFetch("/sites");
  const data = (await res.json()) as { siteEntry?: GscSite[] };
  return data.siteEntry ?? [];
}

export type GscSitemapContent = {
  type?: string;
  // int64 dikirim sebagai string oleh API.
  submitted?: string;
  indexed?: string;
};

export type GscSitemap = {
  path: string;
  type?: string;
  isPending?: boolean;
  isSitemapsIndex?: boolean;
  lastSubmitted?: string;
  lastDownloaded?: string;
  errors?: string;
  warnings?: string;
  contents?: GscSitemapContent[];
};

export async function listSitemaps(siteUrl: string): Promise<GscSitemap[]> {
  const res = await apiFetch(`/sites/${encodeURIComponent(siteUrl)}/sitemaps`);
  const data = (await res.json()) as { sitemap?: GscSitemap[] };
  return data.sitemap ?? [];
}
