/** Shell kartu tabel: border 1px, radius 12, tanpa shadow. Isi berupa <table>. */
export function AdminTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-card overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}
