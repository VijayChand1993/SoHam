import { UserRound } from "lucide-react";
import { BirthOverviewTooltip } from "./BirthOverviewTooltip";
import { BirthOverviewReading } from "./types";

type ChartAtGlanceCardProps = {
  glance: BirthOverviewReading["glance"];
};

export function ChartAtGlanceCard({ glance }: ChartAtGlanceCardProps) {
  return (
    <section className="rounded-xl border border-purple-100 bg-gradient-to-br from-white via-white to-purple-50/80 p-4 shadow-sm">
      <div className="flex gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
          <UserRound aria-hidden className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-extrabold text-[#080047]">
            Your Chart at a Glance
          </h2>
          <p className="mt-2 text-[20px] font-extrabold leading-snug text-[#080047]">
            {glance.title}
          </p>
          <p className="mt-2 max-w-5xl text-[13px] leading-5 text-[#1b1456]">
            {glance.summary}
          </p>

          <div className="mt-4 grid gap-3 border-t border-purple-100 pt-3 sm:grid-cols-3">
            {glance.highlights.map((highlight) => {
              const Icon = highlight.icon;
              const basisItems = highlight.basis?.filter(Boolean) ?? [];
              const basisLabel = basisItems.join(", ");

              return (
                <div
                  aria-label={
                    basisLabel
                      ? `${highlight.label}: ${highlight.value}. ${basisLabel}`
                      : undefined
                  }
                  className="group relative flex items-center gap-3 rounded-xl px-2 py-1.5 outline-none transition hover:bg-white/70 focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-purple-300"
                  key={highlight.label}
                  tabIndex={basisLabel ? 0 : undefined}
                >
                  <Icon aria-hidden className="h-6 w-6 shrink-0 text-purple-700" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#1b1456]">
                      {highlight.label}
                    </p>
                    <p className="text-sm font-extrabold leading-snug text-[#080047]">
                      {highlight.value}
                    </p>
                  </div>
                  <BirthOverviewTooltip items={basisItems} title="Basis" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
