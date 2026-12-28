import { ArrowRight, BarChart3 } from "lucide-react";
import { BirthOverviewLifeArea } from "./types";
import { LifeAreaCard } from "./LifeAreaCard";

type LifeAreaOutlookProps = {
  areas: BirthOverviewLifeArea[];
  onDetailedPredictions?: () => void;
  onLifeAreaSelect?: (area: BirthOverviewLifeArea) => void;
};

export function LifeAreaOutlook({
  areas,
  onDetailedPredictions,
  onLifeAreaSelect
}: LifeAreaOutlookProps) {
  return (
    <section className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <BarChart3 aria-hidden className="h-6 w-6 text-purple-700" />
          <h2 className="text-[17px] font-extrabold text-[#080047]">
            Life Area Outlook
          </h2>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-[13px] font-extrabold text-purple-700 transition hover:bg-purple-50"
          onClick={onDetailedPredictions}
          type="button"
        >
          View detailed predictions
          <ArrowRight aria-hidden className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {areas.map((area) => (
          <LifeAreaCard area={area} key={area.id} onSelect={onLifeAreaSelect} />
        ))}
      </div>
    </section>
  );
}
