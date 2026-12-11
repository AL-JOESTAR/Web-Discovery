import type { GscKeyRow } from "@/lib/gsc-data";
import { fmtInt, fmtPct, fmtPos } from "./format";

function DataTable({
  title,
  rows,
}: {
  title: string;
  rows: GscKeyRow[];
}) {
  if (rows.length === 0) {
    return (
      <section className="admin-card p-6">
        <h2 className="text-base font-semibold text-admin-on-surface">{title}</h2>
        <p className="mt-4 rounded-lg border border-dashed border-admin-outline-variant p-6 text-center text-sm text-admin-on-surface-variant">
          Belum ada impression pada rentang tanggal ini.
        </p>
      </section>
    );
  }

  const th =
    "px-3 py-2 text-right text-xs font-medium text-admin-on-surface";
  const td = "px-3 py-3 text-right tabular-nums";

  return (
    <section className="admin-card overflow-hidden">
      <div className="border-b border-admin-outline-variant px-4 py-3">
        <h2 className="text-base font-semibold text-admin-on-surface">
          {title}
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-admin-surface-low border-b border-admin-outline-variant">
            <tr>
              <th scope="col" className="px-4 py-2 text-xs font-medium text-admin-on-surface">
                Key
              </th>
              <th scope="col" className={th}>
                Klik
              </th>
              <th scope="col" className={th}>
                Impr.
              </th>
              <th scope="col" className={th}>
                CTR
              </th>
              <th scope="col" className={`${th} px-4`}>
                Pos.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-admin-outline-variant">
            {rows.map((row) => (
              <tr
                key={row.key}
                className="transition-colors duration-150 hover:bg-admin-surface-low"
              >
                <td
                  className="max-w-[9rem] px-4 py-3 text-[13px] text-admin-on-surface md:max-w-[13rem]"
                  title={row.key}
                >
                  <span className="block truncate">{row.key || "—"}</span>
                </td>
                <td className={`${td} text-[13px] font-medium text-admin-on-surface`}>
                  {fmtInt(row.clicks)}
                </td>
                <td className={`${td} text-[13px] text-admin-on-surface-variant`}>
                  {fmtInt(row.impressions)}
                </td>
                <td className={`${td} text-[13px] text-admin-on-surface-variant`}>
                  {fmtPct(row.ctr)}
                </td>
                <td className={`${td} px-4 text-[13px] text-admin-on-surface`}>
                  {fmtPos(row.position)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function GscTables({
  queries,
  pages,
}: {
  queries: GscKeyRow[];
  pages: GscKeyRow[];
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <DataTable title="Query Teratas" rows={queries} />
      <DataTable title="Halaman Teratas" rows={pages} />
    </div>
  );
}
