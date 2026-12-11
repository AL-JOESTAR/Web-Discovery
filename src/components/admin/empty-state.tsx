/** Kotak kosong: ikon + pesan + aksi. */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="admin-card flex flex-col items-center gap-3 px-6 py-14 text-center">
      {icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-admin-surface-low text-admin-on-surface-variant">
          {icon}
        </span>
      )}
      <p className="text-base font-semibold text-admin-on-surface">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-admin-on-surface-variant">
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
