import type { Guide } from "@/lib/guides";
import { Icon } from "@/components/admin/icons";

export function GuideCard({
  guide,
  defaultOpen = false,
}: {
  guide: Guide;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group admin-card overflow-hidden" open={defaultOpen}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-admin-surface-low [&::-webkit-details-marker]:hidden">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-admin-accent-container text-admin-on-accent-container">
          <Icon name="help" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-admin-on-surface">
            {guide.title}
          </p>
          <p className="text-xs text-admin-on-surface-variant">
            {guide.steps.length} langkah · klik untuk buka/tutup
          </p>
        </div>
        <span className="ml-auto text-admin-on-surface-variant transition-transform duration-150 group-open:rotate-180">
          <Icon name="chevron" className="h-4 w-4" />
        </span>
      </summary>
      <div className="border-t border-admin-outline-variant px-4 py-4">
        <p className="mb-4 text-sm text-admin-on-surface-variant">
          {guide.intro}
        </p>
        <ol className="flex flex-col gap-3">
          {guide.steps.map((step, index) => (
            <li key={index} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-admin-accent text-[11px] font-semibold text-white">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-admin-on-surface">
                  {step.title}
                </p>
                <p className="text-[13px] leading-[18px] text-admin-on-surface-variant">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}
