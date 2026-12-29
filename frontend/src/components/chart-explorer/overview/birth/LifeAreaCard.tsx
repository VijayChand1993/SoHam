import { ChevronRight } from "lucide-react";
import { BirthOverviewTooltip } from "./BirthOverviewTooltip";
import { BirthOverviewLifeArea, BirthOverviewStatus } from "./types";

const statusStyles: Record<BirthOverviewStatus, string> = {
  attention: "bg-rose-100 text-rose-700",
  mixed: "bg-amber-100 text-amber-800",
  supportive: "bg-emerald-100 text-emerald-700"
};

const statusLabels: Record<BirthOverviewStatus, string> = {
  attention: "Attention",
  mixed: "Mixed",
  supportive: "Supportive"
};

type LifeAreaCardProps = {
  area: BirthOverviewLifeArea;
  onSelect?: (area: BirthOverviewLifeArea) => void;
};

export function LifeAreaCard({ area, onSelect }: LifeAreaCardProps) {
  const Icon = area.icon;
  const keyFactors = area.keyFactors?.filter(Boolean) ?? [];
  const keyFactorsLabel = keyFactors.join(", ");

  return (
    <button
      aria-label={
        keyFactorsLabel
          ? `${area.title}: ${area.description}. ${keyFactorsLabel}`
          : undefined
      }
      className="group relative flex h-full min-h-[106px] w-full items-start gap-3 rounded-xl border border-purple-100 bg-white/90 p-3 text-left shadow-sm outline-none transition hover:border-purple-200 hover:bg-purple-50/40 focus-visible:border-purple-300 focus-visible:ring-2 focus-visible:ring-purple-300"
      onClick={() => onSelect?.(area)}
      type="button"
    >
      <Icon aria-hidden className="mt-1 h-6 w-6 shrink-0 text-purple-700" />
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span className="text-sm font-extrabold leading-snug text-[#080047]">
            {area.title}
          </span>
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${statusStyles[area.status]}`}>
            {statusLabels[area.status]}
          </span>
        </span>
        <span className="mt-2 block text-[20px] font-extrabold leading-none text-[#080047]">
          {area.score}/100
        </span>
        <span className="mt-1 block text-[13px] leading-5 text-[#1b1456]">
          {area.description}
        </span>
      </span>
      <ChevronRight
        aria-hidden
        className="mt-auto h-5 w-5 shrink-0 text-[#080047] transition group-hover:translate-x-0.5"
      />
      <BirthOverviewTooltip items={keyFactors} title="Key factors" />
    </button>
  );
}
