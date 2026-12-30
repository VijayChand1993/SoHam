import { useState } from "react";
import { BarChart3, Crown, Home, Network } from "lucide-react";

import {
  BhavaChalitChartResponse,
  HouseSignificatorsChartResponse,
  KpChartResponse
} from "../../../api/kpClient";
import { ChartExplorerMode } from "../types";
import { KpSectionTabs } from "./KpSectionTabs";
import { formatKpCount } from "./kpFormatters";
import { kpPlaceholderHierarchy, kpSectionSummaries } from "./kpMockData";
import { KpDetailsSection } from "./types";
import { BhavaCuspsSection } from "./sections/bhava-cusps/BhavaCuspsSection";
import { PlanetaryPositionsSection } from "./sections/planetary-positions/PlanetaryPositionsSection";
import { RulingPlanetsSection } from "./sections/ruling-planets/RulingPlanetsSection";
import { SignificatorsSection } from "./sections/significators/SignificatorsSection";
import { KpLordHierarchy } from "./shared/KpLordHierarchy";
import { KpSectionCard } from "./shared/KpSectionCard";
import { KpStatusBadge } from "./shared/KpStatusBadge";

const sectionIcons = {
  bhava_cusps: Home,
  planetary_positions: BarChart3,
  ruling_planets: Crown,
  significators: Network
};

function KpSectionPlaceholder({
  activeSection,
  bhavaChalitChart,
  houseSignificators,
  kpChart,
  mode
}: {
  activeSection: KpDetailsSection;
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const summary = kpSectionSummaries[activeSection];
  const Icon = sectionIcons[activeSection];
  const chartModeLabel = mode === "instant_prashna" ? "Instant Prashna" : "Birth Chart";

  return (
    <KpSectionCard
      badge={summary.badge}
      icon={Icon}
      subtitle={summary.description}
      title={summary.title}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.45fr)]">
        <div className="rounded-xl border border-[#e6ddef] bg-[#fbf9ff] p-4">
          <div className="flex flex-wrap items-center gap-2">
            <KpStatusBadge>{chartModeLabel}</KpStatusBadge>
            <KpStatusBadge tone="supportive">
              {kpChart ? "Chart data available" : "Using dummy data"}
            </KpStatusBadge>
          </div>
          <p className="mt-3 text-[13px] font-medium leading-6 text-[#55466f]">
            This placeholder establishes the KP Details subsection shell. The
            next phases will replace this area with the interactive table and
            detail UI for {summary.title.toLowerCase()}.
          </p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg bg-white px-3 py-2 shadow-sm">
              <div className="text-[11px] font-medium uppercase text-[#6b6080]">
                Cusps
              </div>
              <div className="mt-1 text-[16px] font-medium text-[#160852]">
                {formatKpCount(kpChart?.cusps.length ?? 12, "house")}
              </div>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 shadow-sm">
              <div className="text-[11px] font-medium uppercase text-[#6b6080]">
                Planets
              </div>
              <div className="mt-1 text-[16px] font-medium text-[#160852]">
                {formatKpCount(kpChart?.planets.length ?? 9, "planet")}
              </div>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 shadow-sm">
              <div className="text-[11px] font-medium uppercase text-[#6b6080]">
                Significators
              </div>
              <div className="mt-1 text-[16px] font-medium text-[#160852]">
                {formatKpCount(houseSignificators?.houses.length ?? 12, "house")}
              </div>
            </div>
          </div>
        </div>
        <div className="rounded-xl border border-[#e6ddef] bg-white p-4">
          <KpLordHierarchy items={kpPlaceholderHierarchy} title="Sample KP Hierarchy" />
          <p className="mt-3 text-[12px] font-medium leading-5 text-[#6b6080]">
            {bhavaChalitChart
              ? `Bhava chart context is available for ${bhavaChalitChart.location.name}.`
              : "Bhava chart context will be used here when this section is wired."}
          </p>
        </div>
      </div>
    </KpSectionCard>
  );
}

export function KpDetailsTab({
  bhavaChalitChart,
  houseSignificators,
  kpChart,
  mode
}: {
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const [activeSection, setActiveSection] =
    useState<KpDetailsSection>("bhava_cusps");

  return (
    <div className="space-y-5">
      <KpSectionTabs value={activeSection} onChange={setActiveSection} />
      {activeSection === "bhava_cusps" ? (
        <BhavaCuspsSection kpChart={kpChart} mode={mode} />
      ) : activeSection === "planetary_positions" ? (
        <PlanetaryPositionsSection />
      ) : activeSection === "significators" ? (
        <SignificatorsSection />
      ) : activeSection === "ruling_planets" ? (
        <RulingPlanetsSection kpChart={kpChart} mode={mode} />
      ) : (
        <KpSectionPlaceholder
          activeSection={activeSection}
          bhavaChalitChart={bhavaChalitChart}
          houseSignificators={houseSignificators}
          kpChart={kpChart}
          mode={mode}
        />
      )}
    </div>
  );
}
