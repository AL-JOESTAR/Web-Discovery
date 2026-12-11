const VARIANTS = {
  publish: "bg-admin-success-container text-admin-on-success-container",
  draft: "bg-admin-warning-container text-admin-on-warning-container",
  error: "bg-admin-error-container text-admin-on-error-container",
  info: "bg-admin-info-container text-admin-on-info-container",
} as const;

export type StatusKind = keyof typeof VARIANTS;

/** Lencana status. Warna selalu berpasangan dengan teks — jangan warna saja. */
export function StatusBadge({
  kind,
  label,
}: {
  kind: StatusKind;
  label: string;
}) {
  return <span className={`admin-badge ${VARIANTS[kind]}`}>{label}</span>;
}
