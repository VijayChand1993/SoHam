import { ArrowRight, Hourglass } from "lucide-react";
import { BirthOverviewReading } from "./types";

type PlanetaryPeriodCardProps = {
  onExploreDasha?: () => void;
  period: BirthOverviewReading["planetaryPeriod"];
};

export function PlanetaryPeriodCard({
  onExploreDasha,
  period
}: PlanetaryPeriodCardProps) {
  return (
    <section className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Hourglass aria-hidden className="h-6 w-6 text-purple-700" />
        <h2 className="text-[17px] font-extrabold text-[#080047]">
          Your Current Planetary Period
        </h2>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-purple-100/70 p-3">
          <p className="text-xs font-medium text-[#1b1456]">Mahadasha</p>
          <p className="mt-1 text-[19px] font-extrabold text-[#080047]">
            {period.mahadasha}
          </p>
        </div>
        <div className="rounded-xl bg-purple-50 p-3">
          <p className="text-xs font-medium text-[#1b1456]">Antardasha</p>
          <p className="mt-1 text-[19px] font-extrabold text-[#080047]">
            {period.antardasha}
          </p>
        </div>
      </div>

      <p className="mt-3 text-[13px] leading-5 text-[#1b1456]">
        {period.description}
      </p>
      <div className="mt-3 flex justify-end">
        <button
          className="inline-flex items-center gap-2 rounded-lg border border-purple-300 px-3 py-2 text-[13px] font-extrabold text-purple-700 transition hover:bg-purple-50"
          onClick={onExploreDasha}
          type="button"
        >
          Explore Dasha
          <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
