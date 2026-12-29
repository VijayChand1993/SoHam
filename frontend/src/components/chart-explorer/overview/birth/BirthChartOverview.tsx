import { ReactNode } from "react";
import { AlertTriangle, LoaderCircle } from "lucide-react";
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

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-purple-100/70 ${className}`} />;
}

function ChartAtGlanceSkeleton() {
  return (
    <section className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <SkeletonBlock className="h-10 w-10 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <SkeletonBlock className="h-4 w-44" />
          <SkeletonBlock className="mt-4 h-7 max-w-2xl" />
          <SkeletonBlock className="mt-3 h-4 max-w-4xl" />
          <SkeletonBlock className="mt-2 h-4 max-w-3xl" />
          <div className="mt-4 grid gap-3 border-t border-purple-100 pt-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div className="flex items-center gap-3" key={item}>
                <SkeletonBlock className="h-6 w-6 shrink-0 rounded-full" />
                <div className="flex-1">
                  <SkeletonBlock className="h-3 w-24" />
                  <SkeletonBlock className="mt-2 h-4 w-32" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function LifeAreaOutlookSkeleton() {
  return (
    <section className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SkeletonBlock className="h-5 w-48" />
        <SkeletonBlock className="h-7 w-40" />
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div className="rounded-xl border border-purple-100 p-3" key={item}>
            <div className="flex items-start justify-between gap-3">
              <SkeletonBlock className="h-6 w-6 rounded-full" />
              <SkeletonBlock className="h-6 w-20" />
            </div>
            <SkeletonBlock className="mt-3 h-4 w-36" />
            <SkeletonBlock className="mt-3 h-6 w-20" />
            <SkeletonBlock className="mt-2 h-4 w-full" />
            <SkeletonBlock className="mt-2 h-4 w-3/4" />
          </div>
        ))}
      </div>
    </section>
  );
}

function CompactInsightSkeletons() {
  return (
    <>
      {[0, 1].map((item) => (
        <section
          className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm"
          key={item}
        >
          <SkeletonBlock className="h-5 w-56" />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <SkeletonBlock className="h-20" />
            <SkeletonBlock className="h-20" />
          </div>
          <SkeletonBlock className="mt-3 h-4 w-full" />
          <SkeletonBlock className="mt-2 h-4 w-4/5" />
        </section>
      ))}
    </>
  );
}

export type BirthChartOverviewProps = {
  bhavaChart: OverviewChartCardProps;
  error?: string;
  isLoading?: boolean;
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
  error,
  isLoading,
  onDetailedPredictions,
  onExploreDasha,
  onLifeAreaSelect,
  onRulingPlanetsOpen,
  rashiChart,
  reading,
  rulingPlanetsModal
}: BirthChartOverviewProps) {
  const shouldShowSkeleton = Boolean(isLoading && !error);

  return (
    <>
      {isLoading || error ? (
        <div
          className={`mb-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-[13px] font-bold shadow-sm ${
            error
              ? "border-rose-100 bg-rose-50 text-rose-700"
              : "border-purple-100 bg-white/90 text-[#51486a]"
          }`}
        >
          {error ? (
            <AlertTriangle aria-hidden className="h-4 w-4 shrink-0" />
          ) : (
            <LoaderCircle
              aria-hidden
              className="h-4 w-4 shrink-0 animate-spin text-purple-700"
            />
          )}
          <span>
            {error ||
              "Generating birth overview. Showing saved chart details for now."}
          </span>
        </div>
      ) : null}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(360px,0.85fr)]">
        <div className="order-1 xl:col-start-1 xl:row-start-1">
          {shouldShowSkeleton ? (
            <ChartAtGlanceSkeleton />
          ) : (
            <ChartAtGlanceCard glance={reading.glance} />
          )}
        </div>
        <div className="order-2 xl:col-start-1 xl:row-start-2">
          {shouldShowSkeleton ? (
            <LifeAreaOutlookSkeleton />
          ) : (
            <LifeAreaOutlook
              areas={reading.lifeAreas}
              onDetailedPredictions={onDetailedPredictions}
              onLifeAreaSelect={onLifeAreaSelect}
            />
          )}
        </div>

        <div className="order-3 space-y-4 xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <OverviewChartCard {...rashiChart} />
          <OverviewChartCard {...bhavaChart} />
        </div>

        <div className="order-4 grid gap-4 lg:grid-cols-2 xl:col-start-1 xl:row-start-3">
          {shouldShowSkeleton ? (
            <CompactInsightSkeletons />
          ) : (
            <>
              <PlanetaryPeriodCard
                onExploreDasha={onExploreDasha}
                period={reading.planetaryPeriod}
              />
              <TodayGuidanceCard
                guidance={reading.todayGuidance}
                onViewBasis={onRulingPlanetsOpen}
              />
            </>
          )}
        </div>
      </div>
      {rulingPlanetsModal}
    </>
  );
}
