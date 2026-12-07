import { cn } from "@/lib/utils";
import { MARKETPLACE_STYLES, type Marketplace } from "@/lib/marketplace";

export function MarketplaceBadge({
  label,
  variant = "overlay",
  className,
}: {
  label: Marketplace;
  variant?: "overlay" | "chip" | "plain";
  className?: string;
}) {
  const style = MARKETPLACE_STYLES[label];

  if (variant === "plain") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-foreground",
          className
        )}
      >
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-full", style.bg)}
        />
        {label}
      </span>
    );
  }

  if (variant === "chip") {
    return (
      <span
        className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
          style.bg,
          style.text,
          className
        )}
      >
        {label}
      </span>
    );
  }

  return (
    <span
      className={cn(
        "absolute left-3 top-3 inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition-[filter] group-hover:brightness-95",
        style.bg,
        style.text,
        className
      )}
    >
      {label}
    </span>
  );
}
