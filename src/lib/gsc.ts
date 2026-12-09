import { createPrivateKey, sign } from "node:crypto";

// Search Console API: https://searchconsole.googleapis.com/webmasters/v3
// Auth hanya menerima OAuth 2.0; service account memakai alur JWT server-to-server.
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

type ServiceAccountKey = {
  client_email: string;
  private_key: string;
  private_key_id?: string;
};

let cachedKey: ServiceAccountKey | null = null;
let cachedToken: { value: string; expiresAt: number } | null = null;

function getServiceKey(): ServiceAccountKey {
  if (cachedKey) return cachedKey;
  const raw = process.env.GSC_SERVICE_ACCOUNT_KEY;
  if (!raw) {
    throw new GscError("GSC_SERVICE_ACCOUNT_KEY belum diisi di .env.local.", 400);
  }
  let parsed: ServiceAccountKey;
  try {
    parsed = JSON.parse(Buffer.from(raw, "base64").toString("utf8")) as ServiceAccountKey;
  } catch {
    throw new GscError(
      "GSC_SERVICE_ACCOUNT_KEY tidak bisa di-decode. Isinya harus base64 dari file JSON service account.",
      400
    );
  }
  if (!parsed.client_email || !parsed.private_key) {
    throw new GscError(
      "GSC_SERVICE_ACCOUNT_KEY tidak memuat client_email/private_key.",
      400
    );
  }
  cachedKey = parsed;
  return cachedKey;
}

async function getAccessToken(): Promise<string> {
  // Token berlaku 1 jam; simpan sampai 1 menit sebelum kedaluwarsa supaya satu
  // kunjungan halaman cukup satu permintaan token.
  if (cachedToken && cachedToken.expiresAt - Date.now() > 60_000) {
    return cachedToken.value;
  }
  const key = getServiceKey();
  const now = Math.floor(Date.now() / 1000);
  const b64url = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = {
    alg: "RS256",
    typ: "JWT",
    ...(key.private_key_id ? { kid: key.private_key_id } : {}),
  };
  const claims = {
    iss: key.client_email,
    scope: SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  const input = `${b64url(header)}.${b64url(claims)}`;
  const signature = sign(
    "sha256",
    Buffer.from(input),
    createPrivateKey(key.private_key)
  );

  let res: Response;
  try {
    res = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${input}.${signature.toString("base64url")}`,
      }),
      cache: "no-store",
    });
  } catch {
    throw new GscError("Tidak bisa menghubungi server token Google.", 0);
  }
  if (!res.ok) {
    const detail = await readErrorDetail(res);
    throw new GscError(
      `Gagal mendapatkan token Google (${res.status})${detail ? `: ${detail}` : ""}.`,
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
    const body = (await res.json()) as { error?: { message?: string } };
    return body?.error?.message ?? "";
  } catch {
    return "";
  }
}

async function humanError(res: Response): Promise<string> {
  const detail = await readErrorDetail(res);
  if (res.status === 401 || res.status === 403) {
    return (
      `Akses ditolak (${res.status}). Tambahkan email service account sebagai user ` +
      "properti di Search Console → Settings → Users and property owners, " +
      `permission Owner atau Full.${detail ? ` Detail: ${detail}` : ""}`
    );
  }
  if (res.status === 404) {
    return (
      "Properti Search Console tidak ditemukan atau tidak bisa diakses service " +
      `account.${detail ? ` Detail: ${detail}` : ""}`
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
