const int = new Intl.NumberFormat("id-ID");

export const fmtInt = (value: number) => int.format(Math.round(value));

export const fmtPct = (value: number) =>
  `${(value * 100).toFixed(2).replace(".", ",")}%`;

export const fmtPos = (value: number) => value.toFixed(1).replace(".", ",");

function toDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  // Parse manual sebagai tanggal lokal agar tidak bergeser zona waktu.
  return new Date(y, m - 1, d);
}

export const fmtDateShort = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(
    toDate(iso)
  );

export const fmtDateLong = (iso: string) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(toDate(iso));
