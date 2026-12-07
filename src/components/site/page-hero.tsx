import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  align = "center",
  size = "default",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  size?: "default" | "display";
}) {
  return (
    <header className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && (
        <p className="text-label-sm uppercase tracking-[0.2em] text-accent">
          {eyebrow}
        </p>
      )}
      <h1
        className={cn(
          "mt-3 text-balance font-serif text-4xl font-bold tracking-tight text-foreground sm:text-display-md",
          size === "display" && "lg:text-display-lg"
        )}
      >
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
