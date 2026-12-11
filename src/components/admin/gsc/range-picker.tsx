import Link from "next/link";
import { cn } from "@/lib/utils";
import { GSC_RANGES, type GscRangeId } from "@/lib/gsc-data";

export function RangePicker({ active }: { active: GscRangeId }) {
  return (
    <div className="inline-flex rounded-control border border-line bg-surface-container p-1">
      {GSC_RANGES.map((range) => (
        <Link
          key={range.id}
          href={`/admin/dashboard?range=${range.id}`}
          aria-current={active === range.id ? "true" : undefined}
          className={cn(
            "min-h-tap rounded-[6px] px-3 text-label-md font-semibold transition-colors",
            active === range.id
              ? "bg-foreground text-background"
              : "text-muted hover:text-foreground"
          )}
        >
          {range.label}
        </Link>
      ))}
    </div>
  );
}
