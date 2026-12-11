import Link from "next/link";
import { GSC_RANGES, type GscRangeId } from "@/lib/gsc-data";

export function RangePicker({ active }: { active: GscRangeId }) {
  return (
    <div
      role="group"
      aria-label="Pilih rentang tanggal"
      className="grid grid-cols-4 gap-1 self-stretch rounded-[6px] border border-admin-outline-variant bg-admin-surface-card p-1 sm:inline-grid sm:self-start"
    >
      {GSC_RANGES.map((range) => (
        <Link
          key={range.id}
          href={`/admin/dashboard?range=${range.id}`}
          aria-current={active === range.id ? "true" : undefined}
          className={`flex min-h-11 items-center justify-center rounded-[6px] px-2 text-xs font-medium transition-colors duration-150 ${
            active === range.id
              ? "bg-admin-accent text-admin-on-accent"
              : "text-admin-on-surface hover:bg-admin-surface-low"
          }`}
        >
          {range.label}
        </Link>
      ))}
    </div>
  );
}
