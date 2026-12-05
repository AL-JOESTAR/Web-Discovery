const PUBLIC_PATH = "/storage/v1/object/public/";

/** Supabase uploads are served as-is (often multi-megabyte PNGs). Route them
 *  through the image renderer so the browser gets a right-sized WebP. */
export function imageUrl(url: string, width: number): string {
  if (!url.includes(PUBLIC_PATH)) return url;

  const [base, query = ""] = url.split("?");
  const params = new URLSearchParams(query);
  params.set("width", String(width));
  params.set("quality", "75");
  params.set("format", "webp");

  return `${base.replace(PUBLIC_PATH, "/storage/v1/render/image/public/")}?${params}`;
}
