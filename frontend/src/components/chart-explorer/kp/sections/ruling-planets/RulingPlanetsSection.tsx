import { useMemo, useState } from "react";
import { Copy, Crown, Info } from "lucide-react";

import { KpChartResponse } from "../../../../../api/kpClient";
import { ChartExplorerMode } from "../../../types";
import { KpChartContextCard } from "../../shared/KpChartContextCard";
import { KpSectionCard } from "../../shared/KpSectionCard";
import { getChartContextItems } from "../bhava-cusps/bhavaCuspUtils";
import {
  buildRulingPlanetCopyText,
  rulingPlanetDetails
} from "./rulingPlanetsUtils";
import { RulingPlanetsDetailsTable } from "./RulingPlanetsDetailsTable";
import { RulingPlanetsInfluenceCard } from "./RulingPlanetsInfluenceCard";

export function RulingPlanetsSection({
  kpChart,
  mode
}: {
  kpChart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const [copyLabel, setCopyLabel] = useState("Copy Ruling Planet Details");
  const contextItems = useMemo(
    () => getChartContextItems({ chart: kpChart, mode }),
    [kpChart, mode]
  );

  const handleCopy = async () => {
    const text = buildRulingPlanetCopyText({ chart: kpChart, mode });

    try {
      await navigator.clipboard.writeText(text);
      setCopyLabel("Copied");
      window.setTimeout(() => setCopyLabel("Copy Ruling Planet Details"), 1400);
    } catch {
      setCopyLabel("Copy unavailable");
      window.setTimeout(() => setCopyLabel("Copy Ruling Planet Details"), 1600);
    }
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.58fr)]">
      <KpSectionCard
        icon={Crown}
        subtitle="Calculated for the selected chart's reference date and time."
        title="Ruling Planets"
      >
        <div className="space-y-4 sm:space-y-5">
          <RulingPlanetsDetailsTable items={rulingPlanetDetails} />
          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#7027d9] bg-white px-3 py-2.5 text-[14px] font-medium text-[#3e1594] transition hover:bg-[#f7efff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f4df0] sm:gap-3 sm:px-4 sm:py-3 sm:text-[15px]"
            onClick={handleCopy}
            type="button"
          >
            <Copy aria-hidden="true" className="h-5 w-5" />
            {copyLabel}
          </button>
          <div className="flex items-start gap-3 rounded-lg bg-[#f0e6ff] px-3 py-2.5 text-[12px] font-medium leading-5 text-[#24164f] sm:px-4 sm:py-3 sm:text-[13px]">
            <Info aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#6422d6]" />
            <p>
              The values are dummy UI data for now and refer to the selected
              chart reference time, not today's live ruling planets.
            </p>
          </div>
        </div>
      </KpSectionCard>

      <div className="space-y-5">
        <KpChartContextCard items={contextItems} />
        <RulingPlanetsInfluenceCard />
      </div>
    </div>
  );
}
