import { ReactNode } from "react";
import { ChartAtGlanceCard } from "./ChartAtGlanceCard";
import { LifeAreaOutlook } from "./LifeAreaOutlook";
import { OverviewChartCard } from "./OverviewChartCard";
import { PlanetaryPeriodCard } from "./PlanetaryPeriodCard";
import { TodayGuidanceCard } from "./TodayGuidanceCard";
import {
  BirthOverviewLifeArea,
  BirthOverviewReading,
  OverviewChartCardProps
} from "./types";

export type BirthChartOverviewProps = {
  bhavaChart: OverviewChartCardProps;
  onDetailedPredictions?: () => void;
  onExploreDasha?: () => void;
  onLifeAreaSelect?: (area: BirthOverviewLifeArea) => void;
  onRulingPlanetsOpen?: () => void;
  rashiChart: OverviewChartCardProps;
  reading: BirthOverviewReading;
  rulingPlanetsModal?: ReactNode;
};

export function BirthChartOverview({
  bhavaChart,
  onDetailedPredictions,
  onExploreDasha,
  onLifeAreaSelect,
  onRulingPlanetsOpen,
  rashiChart,
  reading,
  rulingPlanetsModal
}: BirthChartOverviewProps) {
  return (
    <>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,0.85fr)]">
        <div className="order-1 xl:col-start-1 xl:row-start-1">
          <ChartAtGlanceCard glance={reading.glance} />
        </div>
        <div className="order-2 xl:col-start-1 xl:row-start-2">
          <LifeAreaOutlook
            areas={reading.lifeAreas}
            onDetailedPredictions={onDetailedPredictions}
            onLifeAreaSelect={onLifeAreaSelect}
          />
        </div>

        <div className="order-3 space-y-4 xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <OverviewChartCard {...rashiChart} />
          <OverviewChartCard {...bhavaChart} />
        </div>

        <div className="order-4 grid gap-4 lg:grid-cols-2 xl:col-start-1 xl:row-start-3">
          <PlanetaryPeriodCard
            onExploreDasha={onExploreDasha}
            period={reading.planetaryPeriod}
          />
          <TodayGuidanceCard
            guidance={reading.todayGuidance}
            onViewBasis={onRulingPlanetsOpen}
          />
        </div>
      </div>
      {rulingPlanetsModal}
    </>
  );
}
