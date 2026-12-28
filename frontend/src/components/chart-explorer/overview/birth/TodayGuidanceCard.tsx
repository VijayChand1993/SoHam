import { ArrowRight, CalendarDays, Info, Sun } from "lucide-react";
import { BirthOverviewReading } from "./types";

type TodayGuidanceCardProps = {
  guidance: BirthOverviewReading["todayGuidance"];
  onViewBasis?: () => void;
};

export function TodayGuidanceCard({
  guidance,
  onViewBasis
}: TodayGuidanceCardProps) {
  return (
    <section className="rounded-xl border border-amber-100 bg-amber-50/60 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Sun aria-hidden className="h-6 w-6 text-amber-500" />
          <h2 className="text-[17px] font-extrabold text-[#080047]">
            Today's Guidance
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-white/80 px-3 py-1 text-[13px] font-extrabold text-purple-700">
          <CalendarDays aria-hidden className="h-4 w-4" />
          {guidance.dateLabel}
        </span>
      </div>

      <p className="mt-3 text-[17px] font-extrabold leading-snug text-[#080047]">
        {guidance.title}
      </p>
      <p className="mt-2 text-[13px] leading-5 text-[#1b1456]">
        {guidance.summary}
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-amber-100 pt-3">
        <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#1b1456]">
          <Info aria-hidden className="h-4 w-4 text-[#080047]" />
          {guidance.basisLabel}
        </span>
        <button
          className="inline-flex items-center gap-2 rounded-lg border border-purple-300 bg-white/80 px-3 py-2 text-[13px] font-extrabold text-purple-700 transition hover:bg-purple-50"
          onClick={onViewBasis}
          type="button"
        >
          View basis
          <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
