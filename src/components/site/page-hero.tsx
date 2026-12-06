import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <header className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && (
        <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-3 text-balance font-serif text-3xl font-bold tracking-tight text-foreground sm:text-display-md">
        {title}
      </h1>
      {description && (
        <p
          className={cn(
            "mt-4 text-body-md text-muted sm:text-body-lg",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      )}
    </header>
  );
}
