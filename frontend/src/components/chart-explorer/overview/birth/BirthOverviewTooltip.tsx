import { Info } from "lucide-react";

type BirthOverviewTooltipProps = {
  items?: string[];
  title: string;
};

export function BirthOverviewTooltip({ items = [], title }: BirthOverviewTooltipProps) {
  const visibleItems = items.filter(Boolean);

  if (!visibleItems.length) {
    return null;
  }

  return (
    <span className="pointer-events-none absolute left-1/2 top-[calc(100%+10px)] z-30 w-[min(260px,calc(100vw-48px))] -translate-x-1/2 rounded-xl border border-[#d8cce8] bg-white px-3 py-2.5 text-left opacity-0 shadow-[0_14px_34px_rgba(32,21,66,0.18)] transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">
      <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-l border-t border-[#d8cce8] bg-white" />
      <span className="relative flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.04em] text-[#5b21b6]">
        <Info aria-hidden className="h-3.5 w-3.5" />
        {title}
      </span>
      <span className="relative mt-2 grid gap-1.5">
        {visibleItems.map((item, index) => (
          <span
            className="block rounded-lg bg-[#f7f2fc] px-2.5 py-1.5 text-[12px] font-semibold leading-5 text-[#2f2942]"
            key={`${item}-${index}`}
          >
            {item}
          </span>
        ))}
      </span>
    </span>
  );
}
