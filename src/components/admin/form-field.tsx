/** Label di atas kontrol + opsional teks bantuan di bawahnya. */
export function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="admin-label">{label}</span>
      {children}
      {hint && <p className="admin-hint">{hint}</p>}
    </div>
  );
}
