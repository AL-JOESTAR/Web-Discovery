import type { GscKeyRow } from "@/lib/gsc-data";
import { fmtInt, fmtPct, fmtPos } from "./format";

function DataTable({
  title,
  column,
  rows,
}: {
  title: string;
  column: string;
  rows: GscKeyRow[];
}) {
  if (rows.length === 0) {
    return (
      <section className="card p-6">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
        <p className="mt-4 rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">
          Belum ada impression pada rentang tanggal ini.
        </p>
      </section>
    );
  }

  const head =
    "px-4 py-3 text-right text-xs font-medium uppercase tracking-[0.1em] text-stone-500";

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-stone-50">
            <tr>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.1em] text-stone-500">
                #
              </th>
              <th className="px-4 py-3 text-xs font-medium uppercase tracking-[0.1em] text-stone-500">
                {column}
              </th>
              <th className={head}>Klik</th>
              <th className={`${head} hidden sm:table-cell`}>Impr.</th>
              <th className={head}>CTR</th>
              <th className={`${head} hidden sm:table-cell`}>Pos.</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row, index) => (
              <tr key={row.key} className="hover:bg-surface-container-low">
                <td className="px-4 py-2.5 text-xs text-stone-500">
                  {index + 1}
                </td>
                <td className="max-w-[12rem] px-4 py-2.5 md:max-w-[20rem]">
                  <span className="block truncate" title={row.key}>
                    {row.key || "—"}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-medium text-stone-900">
                  {fmtInt(row.clicks)}
                </td>
                <td className="hidden px-4 py-2.5 text-right text-stone-500 sm:table-cell">
                  {fmtInt(row.impressions)}
                </td>
                <td className="px-4 py-2.5 text-right text-stone-500">
                  {fmtPct(row.ctr)}
                </td>
                <td className="hidden px-4 py-2.5 text-right text-stone-500 sm:table-cell">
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
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <DataTable title="Query teratas" column="Query" rows={queries} />
      <DataTable title="Halaman teratas" column="Halaman" rows={pages} />
    </div>
  );
}
