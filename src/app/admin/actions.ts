"use server";

import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { TAGS, hasPexelsEnv } from "@/lib/config";
import { slugify } from "@/lib/utils";
import { detectMarketplace, isMarketplace } from "@/lib/marketplace";
import { makeShopeeAffiliateLink } from "@/lib/shopee";

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");
  const { data: admin } = await supabase
    .from("admins")
    .select("email")
    .ilike("email", user.email ?? "")
    .single();
  if (!admin) throw new Error("Unauthorized");
  return admin;
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export type ActionState = {
  ok: boolean;
  error?: string;
  slug?: string;
  id?: string;
};

// ─── Articles ────────────────────────────────────────────────────────────────

export async function createArticle(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const category_id = String(formData.get("category_id") || "") || null;
  const excerpt = String(formData.get("excerpt") || "").trim() || null;
  const content_html = sanitizeHtml(String(formData.get("content_html") || "")).trim();
  const content_json = String(formData.get("content_json") || "").trim();
  const cover_image = String(formData.get("cover_image") || "").trim() || null;
  const status = String(formData.get("status") || "draft");
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;
  const seo_keywords =
    String(formData.get("seo_keywords") || "").trim() || null;
  const focus_keyphrase =
    String(formData.get("focus_keyphrase") || "").trim() || null;
  const template = parseArticleTemplate(
    String(formData.get("template") || "classic")
  );
  const gallery = parseGallery(String(formData.get("gallery") || ""));
  const section_images = parseSectionImages(
    String(formData.get("section_images") || "")
  );

  if (!title) return { ok: false, error: "Judul harus diisi." };

  let slug = customSlug ? slugify(customSlug) : slugify(title);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(title);
  if (!slug) return { ok: false, error: "Slug tidak valid." };

  const published_at =
    status === "published" ? new Date().toISOString() : null;

  const { data, error } = await adminClient()
    .from("articles")
    .insert({
      title,
      slug,
      category_id,
      excerpt,
      content_html,
      content_json: (() => {
        try {
          return content_json ? JSON.parse(content_json) : null;
        } catch {
          return null;
        }
      })(),
      cover_image,
      status,
      seo_title,
      seo_description,
      seo_keywords,
      focus_keyphrase,
      template,
      gallery,
      section_images,
      published_at,
    })
    .select("id, slug")
    .single();

  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug sudah digunakan." };
    return { ok: false, error: "Gagal menyimpan artikel." };
  }

  revalidateTag(TAGS.articles, "hours");
  revalidateTag(TAGS.settings, "hours");
  revalidatePath("/blog");
  if (status === "published") {
    revalidatePath(`/blog/${data.slug}`);
  }

  return { ok: true, id: data.id, slug: data.slug };
}

export async function updateArticle(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const category_id = String(formData.get("category_id") || "") || null;
  const excerpt = String(formData.get("excerpt") || "").trim() || null;
  const content_html = sanitizeHtml(String(formData.get("content_html") || "")).trim();
  const content_json = String(formData.get("content_json") || "").trim();
  const cover_image = String(formData.get("cover_image") || "").trim() || null;
  const status = String(formData.get("status") || "draft");
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;
  const seo_keywords =
    String(formData.get("seo_keywords") || "").trim() || null;
  const focus_keyphrase =
    String(formData.get("focus_keyphrase") || "").trim() || null;
  const template = parseArticleTemplate(
    String(formData.get("template") || "classic")
  );
  const gallery = parseGallery(String(formData.get("gallery") || ""));
  const section_images = parseSectionImages(
    String(formData.get("section_images") || "")
  );

  if (!id || !title) return { ok: false, error: "Data tidak lengkap." };

  let slug = customSlug ? slugify(customSlug) : slugify(title);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(title);

  const { data: oldArticle } = await adminClient()
    .from("articles")
    .select("slug, status")
    .eq("id", id)
    .single();
  const oldSlug = oldArticle?.slug ?? slug;
  const wasPublished = oldArticle?.status === "published";

  const published_at =
    status === "published" && !wasPublished
      ? new Date().toISOString()
      : undefined;

  const updateData: Record<string, unknown> = {
    title,
    slug,
    category_id,
    excerpt,
    content_html,
    content_json: (() => {
        try {
          return content_json ? JSON.parse(content_json) : null;
        } catch {
          return null;
        }
      })(),
    cover_image,
    status,
    seo_title,
    seo_description,
    seo_keywords,
    focus_keyphrase,
    template,
    gallery,
    section_images,
    updated_at: new Date().toISOString(),
  };
  if (published_at) updateData.published_at = published_at;

  const { error } = await adminClient()
    .from("articles")
    .update(updateData)
    .eq("id", id);

  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug sudah digunakan." };
    return { ok: false, error: "Gagal mengupdate artikel." };
  }

  revalidateTag(TAGS.articles, "hours");
  revalidateTag(TAGS.settings, "hours");
  revalidatePath("/blog");
  revalidatePath("/");
  revalidatePath(`/blog/${oldSlug}`);
  if (oldSlug !== slug) revalidatePath(`/blog/${slug}`);

  return { ok: true, id, slug };
}

export async function deleteArticle(id: string): Promise<ActionState> {
  await requireAdmin();
  const { data } = await adminClient()
    .from("articles")
    .select("slug")
    .eq("id", id)
    .single();
  const slug = data?.slug;

  const { error } = await adminClient()
    .from("articles")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal menghapus." };

  revalidateTag(TAGS.articles, "hours");
  revalidateTag(TAGS.settings, "hours");
  revalidatePath("/blog");
  revalidatePath("/");
  if (slug) revalidatePath(`/blog/${slug}`);
  return { ok: true };
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function createCategory(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;

  if (!name) return { ok: false, error: "Nama kategori harus diisi." };
  let slug = customSlug ? slugify(customSlug) : slugify(name);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(name);

  const { data, error } = await adminClient()
    .from("categories")
    .insert({ name, slug, description, seo_title, seo_description })
    .select("id, slug")
    .single();
  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug kategori sudah digunakan." };
    return { ok: false, error: "Gagal menyimpan." };
  }

  revalidateTag(TAGS.categories, "hours");
  revalidatePath("/kategori");
  revalidatePath(`/kategori/${slug}`);
  revalidatePath("/");
  return { ok: true, id: data.id, slug: data.slug };
}

export async function updateCategory(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const description = String(formData.get("description") || "").trim() || null;
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;

  if (!id || !name) return { ok: false, error: "Data tidak lengkap." };
  let slug = customSlug ? slugify(customSlug) : slugify(name);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(name);

  const { data: old } = await adminClient()
    .from("categories")
    .select("slug")
    .eq("id", id)
    .single();
  const oldSlug = old?.slug ?? slug;

  const { error } = await adminClient()
    .from("categories")
    .update({
      name,
      slug,
      description,
      seo_title,
      seo_description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug kategori sudah digunakan." };
    return { ok: false, error: "Gagal mengupdate." };
  }

  revalidateTag(TAGS.categories, "hours");
  revalidateTag(TAGS.articles, "hours");
  revalidatePath("/kategori");
  revalidatePath(`/kategori/${oldSlug}`);
  if (oldSlug !== slug) revalidatePath(`/kategori/${slug}`);
  revalidatePath("/");
  return { ok: true, id, slug };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await requireAdmin();
  const { data } = await adminClient()
    .from("categories")
    .select("slug")
    .eq("id", id)
    .single();
  const slug = data?.slug;

  const { error } = await adminClient()
    .from("categories")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal menghapus." };

  revalidateTag(TAGS.categories, "hours");
  revalidateTag(TAGS.articles, "hours");
  revalidatePath("/kategori");
  if (slug) revalidatePath(`/kategori/${slug}`);
  revalidatePath("/");
  return { ok: true };
}

// ─── Pages ───────────────────────────────────────────────────────────────────

export async function createPage(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const content_html = sanitizeHtml(String(formData.get("content_html") || "")).trim();
  const content_json = String(formData.get("content_json") || "").trim();
  const published = String(formData.get("published") || "true") === "true";
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;

  if (!title) return { ok: false, error: "Judul harus diisi." };
  let slug = customSlug ? slugify(customSlug) : slugify(title);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(title);

  const { data, error } = await adminClient()
    .from("pages")
    .insert({
      title,
      slug,
      content_html,
      content_json: (() => {
        try {
          return content_json ? JSON.parse(content_json) : null;
        } catch {
          return null;
        }
      })(),
      published,
      seo_title,
      seo_description,
    })
    .select("id, slug")
    .single();
  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug halaman sudah digunakan." };
    return { ok: false, error: "Gagal menyimpan." };
  }

  revalidateTag(TAGS.pages, "hours");
  revalidatePath(`/${slug}`);
  revalidatePath("/");
  return { ok: true, id: data.id, slug: data.slug };
}

export async function updatePage(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const customSlug = String(formData.get("slug") || "").trim();
  const content_html = sanitizeHtml(String(formData.get("content_html") || "")).trim();
  const content_json = String(formData.get("content_json") || "").trim();
  const published = String(formData.get("published") || "true") === "true";
  const seo_title = String(formData.get("seo_title") || "").trim() || null;
  const seo_description =
    String(formData.get("seo_description") || "").trim() || null;

  if (!id || !title) return { ok: false, error: "Data tidak lengkap." };
  let slug = customSlug ? slugify(customSlug) : slugify(title);
  if (!slug || !SLUG_RE.test(slug)) slug = slugify(title);

  const { data: old } = await adminClient()
    .from("pages")
    .select("slug")
    .eq("id", id)
    .single();
  const oldSlug = old?.slug ?? slug;

  const { error } = await adminClient()
    .from("pages")
    .update({
      title,
      slug,
      content_html,
      content_json: (() => {
        try {
          return content_json ? JSON.parse(content_json) : null;
        } catch {
          return null;
        }
      })(),
      published,
      seo_title,
      seo_description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) {
    if (error.code === "23505")
      return { ok: false, error: "Slug halaman sudah digunakan." };
    return { ok: false, error: "Gagal mengupdate." };
  }

  revalidateTag(TAGS.pages, "hours");
  revalidatePath(`/${oldSlug}`);
  if (oldSlug !== slug) revalidatePath(`/${slug}`);
  revalidatePath("/");
  return { ok: true, id, slug };
}

export async function deletePage(id: string): Promise<ActionState> {
  await requireAdmin();
  const { data } = await adminClient()
    .from("pages")
    .select("slug")
    .eq("id", id)
    .single();
  const slug = data?.slug;

  const { error } = await adminClient().from("pages").delete().eq("id", id);
  if (error) return { ok: false, error: "Gagal menghapus." };

  revalidateTag(TAGS.pages, "hours");
  if (slug) revalidatePath(`/${slug}`);
  revalidatePath("/");
  return { ok: true };
}

// ─── Settings ────────────────────────────────────────────────────────────────

export async function updateSiteSettings(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const raw = String(formData.get("settings") || "").trim();
  if (!raw) return { ok: false, error: "Data tidak valid." };

  let value: Record<string, unknown>;
  try {
    value = JSON.parse(raw);
  } catch {
    return { ok: false, error: "JSON tidak valid." };
  }

  const { error } = await adminClient()
    .from("site_settings")
    .upsert({ key: "site", value }, { onConflict: "key" });
  if (error) return { ok: false, error: "Gagal menyimpan." };

  revalidateTag(TAGS.settings, "hours");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  return { ok: true };
}

// ─── Affiliate Links ────────────────────────────────────────────────────────

const URL_RE = /^https?:\/\/[^\s]+/i;

function sanitizeHtml(html: string): string {
  let out = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  out = out.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "");
  out = out.replace(/<iframe\b[^>]*>.*?<\/iframe>/gi, "");
  out = out.replace(/<object\b[^>]*>.*?<\/object>/gi, "");
  out = out.replace(/<embed\b[^>]*>/gi, "");
  out = out.replace(/<base\b[^>]*>/gi, "");
  out = out.replace(/<meta\b[^>]*>/gi, "");
  out = out.replace(/<link\b[^>]*>/gi, "");
  out = out.replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "");
  out = out.replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "");
  out = out.replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "");
  out = out.replace(/javascript\s*:/gi, "");
  out = out.replace(/vbscript\s*:/gi, "");
  out = out.replace(/data\s*:/gi, "data-blocked:");
  return out;
}

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parseHarga(raw: FormDataEntryValue | null): number | null | -1 {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  const num = Number(value.replace(",", "."));
  if (!Number.isFinite(num) || num < 0) return -1;
  return Math.round(num * 100) / 100;
}

function parseRating(raw: FormDataEntryValue | null): number | null | -1 {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  const num = Number(value.replace(",", "."));
  if (!Number.isFinite(num) || num < 0 || num > 5) return -1;
  return Math.round(num * 10) / 10;
}

function parseRatingCount(raw: FormDataEntryValue | null): number | null | -1 {
  const value = String(raw ?? "").trim();
  if (!value) return null;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return -1;
  return Math.floor(num);
}

function parseMarketplace(
  raw: FormDataEntryValue | null,
  url: string
): string | null {
  const value = String(raw ?? "").trim();
  if (value && isMarketplace(value)) return value;
  return detectMarketplace(url);
}
const ARTICLE_TEMPLATES = ["classic", "hero", "magazine"] as const;
type ArticleTemplate = (typeof ARTICLE_TEMPLATES)[number];

function parseArticleTemplate(raw: string): ArticleTemplate {
  return ARTICLE_TEMPLATES.includes(raw as ArticleTemplate)
    ? (raw as ArticleTemplate)
    : "classic";
}

function parseGallery(raw: string): { url: string; alt?: string }[] {
  if (!raw.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is { url: string; alt?: string } =>
      !!item &&
      typeof item === "object" &&
      typeof (item as { url?: unknown }).url === "string" &&
      URL_RE.test((item as { url: string }).url)
  );
}

function parseSectionImages(
  raw: string
): { index: number; heading?: string; url: string; alt?: string; caption?: string }[] {
  if (!raw.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  return parsed.flatMap((item) => {
    if (
      !item ||
      typeof item !== "object" ||
      typeof (item as { url?: unknown }).url !== "string" ||
      !URL_RE.test((item as { url: string }).url)
    )
      return [];
    const obj = item as {
      index?: unknown;
      heading?: unknown;
      url: string;
      alt?: unknown;
      caption?: unknown;
    };
    const index = Number(obj.index);
    return [
      {
        index: Number.isInteger(index) && index >= 0 ? index : 0,
        heading:
          typeof obj.heading === "string" ? obj.heading.slice(0, 300) : undefined,
        url: obj.url,
        alt: typeof obj.alt === "string" ? obj.alt.slice(0, 500) : undefined,
        caption:
          typeof obj.caption === "string" ? obj.caption.slice(0, 500) : undefined,
      },
    ];
  });
}

export async function createAffiliateLink(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const nama = String(formData.get("nama") || "").trim();
  const url = String(formData.get("url") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim() || null;
  const gambar = String(formData.get("gambar") || "").trim() || null;
  const harga = parseHarga(formData.get("harga"));
  const rating = parseRating(formData.get("rating"));
  const ratingCount = parseRatingCount(formData.get("rating_count"));

  if (!nama) return { ok: false, error: "Nama harus diisi." };
  if (!URL_RE.test(url)) {
    return { ok: false, error: "URL tidak valid. Gunakan http:// atau https://." };
  }
  if (gambar && !URL_RE.test(gambar)) {
    return { ok: false, error: "URL gambar tidak valid. Gunakan http:// atau https://." };
  }
  if (harga === -1) {
    return { ok: false, error: "Harga tidak valid. Gunakan angka 0 atau lebih." };
  }
  if (rating === -1) {
    return { ok: false, error: "Rating tidak valid. Gunakan angka 0 sampai 5." };
  }
  if (ratingCount === -1) {
    return { ok: false, error: "Jumlah ulasan tidak valid. Gunakan angka 0 atau lebih." };
  }

  const shopee = makeShopeeAffiliateLink(url);
  if (!shopee.ok) return { ok: false, error: shopee.error };
  const storedUrl = shopee.url;

  const { data, error } = await adminClient()
    .from("affiliate_links")
    .insert({
      nama,
      url: storedUrl,
      kategori,
      gambar,
      harga,
      marketplace: parseMarketplace(formData.get("marketplace"), storedUrl),
      rating,
      rating_count: ratingCount,
    })
    .select("id, nama")
    .single();
  if (error) return { ok: false, error: "Gagal menyimpan link afiliasi." };

  revalidateTag(TAGS.affiliate, "hours");
  revalidatePath("/");
  revalidatePath("/admin/affiliate");
  revalidatePath("/admin/prompt");
  return { ok: true, id: data.id };
}

export async function updateAffiliateLink(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const nama = String(formData.get("nama") || "").trim();
  const url = String(formData.get("url") || "").trim();
  const kategori = String(formData.get("kategori") || "").trim() || null;
  const gambar = String(formData.get("gambar") || "").trim() || null;
  const harga = parseHarga(formData.get("harga"));
  const rating = parseRating(formData.get("rating"));
  const ratingCount = parseRatingCount(formData.get("rating_count"));

  if (!id || !nama) return { ok: false, error: "Data tidak lengkap." };
  if (!URL_RE.test(url)) {
    return { ok: false, error: "URL tidak valid. Gunakan http:// atau https://." };
  }
  if (gambar && !URL_RE.test(gambar)) {
    return { ok: false, error: "URL gambar tidak valid. Gunakan http:// atau https://." };
  }
  if (harga === -1) {
    return { ok: false, error: "Harga tidak valid. Gunakan angka 0 atau lebih." };
  }
  if (rating === -1) {
    return { ok: false, error: "Rating tidak valid. Gunakan angka 0 sampai 5." };
  }
  if (ratingCount === -1) {
    return { ok: false, error: "Jumlah ulasan tidak valid. Gunakan angka 0 atau lebih." };
  }

  // Idempoten: URL yang sudah an_redir/shp.ee/shope.ee lewat tanpa dibungkus
  // ulang, jadi simpan ulang dari form edit tidak menggandakan link.
  const shopee = makeShopeeAffiliateLink(url);
  if (!shopee.ok) return { ok: false, error: shopee.error };
  const storedUrl = shopee.url;

  const { error } = await adminClient()
    .from("affiliate_links")
    .update({
      nama,
      url: storedUrl,
      kategori,
      gambar,
      harga,
      marketplace: parseMarketplace(formData.get("marketplace"), storedUrl),
      rating,
      rating_count: ratingCount,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal mengupdate link afiliasi." };

  revalidateTag(TAGS.affiliate, "hours");
  revalidatePath("/");
  revalidatePath("/admin/affiliate");
  revalidatePath("/admin/prompt");
  return { ok: true, id };
}

export async function deleteAffiliateLink(id: string): Promise<ActionState> {
  await requireAdmin();
  const { error } = await adminClient()
    .from("affiliate_links")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal menghapus." };

  revalidateTag(TAGS.affiliate, "hours");
  revalidatePath("/");
  revalidatePath("/admin/affiliate");
  revalidatePath("/admin/prompt");
  return { ok: true };
}

// ─── Notes ──────────────────────────────────────────────────────────────────

export async function createNote(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const pinned = String(formData.get("pinned") || "false") === "true";

  if (!title) return { ok: false, error: "Judul catatan harus diisi." };

  const { data, error } = await adminClient()
    .from("admin_notes")
    .insert({ title, content, pinned })
    .select("id")
    .single();
  if (error) return { ok: false, error: "Gagal menyimpan catatan." };

  revalidatePath("/admin/catatan");
  return { ok: true, id: data.id };
}

export async function updateNote(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const pinned = String(formData.get("pinned") || "false") === "true";

  if (!id || !title) return { ok: false, error: "Data tidak lengkap." };

  const { error } = await adminClient()
    .from("admin_notes")
    .update({ title, content, pinned, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal mengupdate catatan." };

  revalidatePath("/admin/catatan");
  return { ok: true, id };
}

export async function deleteNote(id: string): Promise<ActionState> {
  await requireAdmin();
  const { error } = await adminClient()
    .from("admin_notes")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal menghapus." };

  revalidatePath("/admin/catatan");
  return { ok: true };
}

export async function toggleNotePin(id: string): Promise<ActionState> {
  await requireAdmin();
  const { data: note } = await adminClient()
    .from("admin_notes")
    .select("pinned")
    .eq("id", id)
    .single();
  if (!note) return { ok: false, error: "Catatan tidak ditemukan." };

  const { error } = await adminClient()
    .from("admin_notes")
    .update({ pinned: !note.pinned, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return { ok: false, error: "Gagal menyematkan catatan." };

  revalidatePath("/admin/catatan");
  return { ok: true, id };
}

// ─── Upload ──────────────────────────────────────────────────────────────────

export async function uploadImage(formData: FormData): Promise<
  ActionState & { url?: string }
> {
  await requireAdmin();
  const file = formData.get("file") as File | null;
  if (!file) return { ok: false, error: "File tidak ada." };
  if (file.size > 8 * 1024 * 1024) return { ok: false, error: "File terlalu besar (maks 8MB)." };
  const mime = file.type || "";
  const allowed = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"];
  if (!allowed.includes(mime)) return { ok: false, error: "Tipe file tidak diperbolehkan." };
  const extMap: Record<string, string> = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/avif": "avif",
    "image/gif": "gif",
  };
  const ext = extMap[mime] || "jpg";
  const path = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await adminClient().storage
    .from("images")
    .upload(path, file, {
      contentType: mime,
      upsert: false,
    });
  if (error) return { ok: false, error: `Gagal upload: ${error.message}` };

  const {
    data: { publicUrl },
  } = adminClient().storage.from("images").getPublicUrl(path);

  return { ok: true, url: publicUrl };
}

// ─── Pexels Image Search ─────────────────────────────────────────────────────

export type PexelsSearchImage = {
  id: number;
  thumbnail: string;
  full: string;
  alt: string;
  photographer: string;
};

export type PexelsSearchResponse =
  | { ok: false; error: string }
  | { ok: true; images: PexelsSearchImage[] };

export async function searchPexels(
  query: string
): Promise<PexelsSearchResponse> {
  await requireAdmin();
  const apiKey = hasPexelsEnv ? process.env.PEXELS_API_KEY : undefined;
  if (!apiKey) {
    return { ok: false, error: "PEXELS_API_KEY belum dikonfigurasi." };
  }
  const q = query.trim();
  if (!q) return { ok: false, error: "Kata kunci pencarian kosong." };

  const url = new URL("https://api.pexels.com/v1/search");
  url.searchParams.set("query", q);
  url.searchParams.set("per_page", "10");
  url.searchParams.set("orientation", "landscape");

  try {
    const res = await fetch(url, {
      headers: { Authorization: apiKey },
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        ok: false,
        error:
          res.status === 401
            ? "API key Pexels tidak valid."
            : `Pexels API error (${res.status}).`,
      };
    }
    const data = await res.json();
    const photos = (data as { photos?: unknown[] }).photos ?? [];
    const images: PexelsSearchImage[] = photos
      .map((p) => {
        const photo = p as {
          id?: number;
          src?: { medium?: string; large2x?: string; original?: string };
          alt?: string;
          photographer?: string;
        };
        return {
          id: photo.id ?? 0,
          thumbnail: photo.src?.medium ?? "",
          full: photo.src?.large2x ?? photo.src?.original ?? "",
          alt: photo.alt ?? "",
          photographer: photo.photographer ?? "",
        };
      })
      .filter((img) => img.thumbnail && img.full);
    return { ok: true, images };
  } catch {
    return { ok: false, error: "Gagal menghubungi Pexels." };
  }
}

export type DownloadPexelsResponse =
  | { ok: false; error: string }
  | { ok: true; url: string };

export async function downloadPexelsImage(
  imageUrl: string
): Promise<DownloadPexelsResponse> {
  await requireAdmin();
  if (!URL_RE.test(imageUrl)) {
    return { ok: false, error: "URL gambar tidak valid." };
  }

  try {
    let parsed: URL;
    try {
      parsed = new URL(imageUrl);
    } catch {
      return { ok: false, error: "URL gambar tidak valid." };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, error: "URL gambar tidak valid." };
    }
    const hostname = parsed.hostname.toLowerCase();
    const allowedHostnames = ["images.pexels.com"];
    const isAllowed =
      allowedHostnames.includes(hostname) ||
      (hostname.endsWith(".pexels.com") && hostname !== "pexels.com");
    if (!isAllowed) {
      return { ok: false, error: "URL gambar tidak diperbolehkan." };
    }
    const res = await fetch(parsed.toString(), { cache: "no-store" });
    if (!res.ok) {
      return { ok: false, error: "Gagal mengunduh gambar dari Pexels." };
    }
    const blob = await res.blob();
    const mime = blob.type || "";
    const allowed = ["image/png", "image/jpeg", "image/webp", "image/avif", "image/gif"];
    if (!allowed.includes(mime)) {
      return { ok: false, error: "Tipe file tidak diperbolehkan." };
    }
    const extMap: Record<string, string> = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
      "image/avif": "avif",
      "image/gif": "gif",
    };
    const ext = extMap[mime] || "jpg";
    const path = `pexels/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await adminClient().storage
      .from("images")
      .upload(path, blob, {
        contentType: blob.type || "image/jpeg",
        upsert: false,
      });
    if (error) {
      return { ok: false, error: `Gagal upload: ${error.message}` };
    }

    const {
      data: { publicUrl },
    } = adminClient().storage.from("images").getPublicUrl(path);

    return { ok: true, url: publicUrl };
  } catch {
    return { ok: false, error: "Gagal mengunduh gambar." };
  }
}

// ─── Search Console ──────────────────────────────────────────────────────────

export async function refreshGsc() {
  await requireAdmin();
  // updateTag meng-expire cache seketika supaya request berikutnya mengambil
  // data baru (revalidateTag justru menyajikan data basi dulu).
  updateTag(TAGS.gsc);
}