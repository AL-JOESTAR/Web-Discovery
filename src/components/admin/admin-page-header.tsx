/** Judul halaman admin: h1 dulu, aksi di kanan, GuideCard di bawah judul. */
export function AdminPageHeader({
  title,
  subtitle,
  action,
  guide,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  guide?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight text-admin-on-surface md:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-admin-on-surface-variant">
              {subtitle}
            </p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {guide && <div className="mt-4">{guide}</div>}
    </div>
  );
}
