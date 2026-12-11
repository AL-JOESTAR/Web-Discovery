import Link from "next/link";

/**
 * Kartu angka. `href` membuat seluruh kartu jadi tautan (dipakai kartu
 * statistik /admin/artikel yang dulu berupa Link).
 */
export function KpiCard({
  label,
  value,
  href,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  href?: string;
  icon?: React.ReactNode;
}) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-admin-on-surface-variant">
          {label}
        </span>
        {icon}
      </span>
      <span className="text-2xl font-semibold tabular-nums text-admin-on-surface">
        {value}
      </span>
    </>
  );
  const className =
    "flex flex-col gap-1 rounded-xl border border-admin-outline-variant bg-admin-surface-card p-4 transition-colors duration-150 hover:border-admin-on-surface";

  return href ? (
    <Link href={href} className={className}>
      {body}
    </Link>
  ) : (
    <article className={className}>{body}</article>
  );
}
