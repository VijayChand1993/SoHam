import {
  BirthLifeAreaId,
  BirthOverviewResponse,
  BirthPredictionsResponse
} from "../../../../api/kpClient";
import { BirthLifeAreaPredictionPanel } from "./BirthLifeAreaPredictionPanel";
import { BirthLifeAreaSelector } from "./BirthLifeAreaSelector";
import { BirthPredictionSummary } from "./BirthPredictionSummary";

export function BirthPredictionsTab({
  error = "",
  isLoading = false,
  onLifeAreaSelect,
  onRetry,
  outlookAreas,
  predictions,
  selectedLifeArea
}: {
  error?: string;
  isLoading?: boolean;
  onLifeAreaSelect?: (lifeAreaId: BirthLifeAreaId) => void;
  onRetry?: () => void;
  outlookAreas?: BirthOverviewResponse["life_area_outlook"];
  predictions?: BirthPredictionsResponse | null;
  selectedLifeArea?: BirthLifeAreaId | null;
}) {
  const lifeAreaPredictions = predictions?.life_area_predictions ?? [];
  const selectedPrediction =
    lifeAreaPredictions.find((prediction) => prediction.id === selectedLifeArea) ??
    lifeAreaPredictions[0] ??
    null;

  return (
    <div className="space-y-4">
      <BirthPredictionSummary
        error={error}
        isLoading={isLoading}
        metadata={predictions?.metadata}
        onRetry={onRetry}
        overview={predictions?.overview}
      />

      {isLoading && !predictions ? (
        <div className="grid gap-4">
          <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="h-5 w-48 animate-pulse rounded-lg bg-purple-100/70" />
              <div className="h-4 w-36 animate-pulse rounded-lg bg-purple-100/70" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div className="rounded-xl border border-[#e4dfea] p-3" key={item}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="h-5 w-36 animate-pulse rounded-lg bg-purple-100/70" />
                    <div className="h-6 w-20 animate-pulse rounded-lg bg-purple-100/70" />
                  </div>
                  <div className="mt-4 h-6 w-20 animate-pulse rounded-lg bg-purple-100/70" />
                  <div className="mt-2 h-4 w-full animate-pulse rounded-lg bg-purple-100/70" />
                  <div className="mt-2 h-4 w-2/3 animate-pulse rounded-lg bg-purple-100/70" />
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
            <div className="h-6 w-64 animate-pulse rounded-lg bg-purple-100/70" />
            <div className="mt-3 h-4 w-full animate-pulse rounded-lg bg-purple-100/70" />
            <div className="mt-2 h-4 w-4/5 animate-pulse rounded-lg bg-purple-100/70" />
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-purple-100/70" />
          </section>
        </div>
      ) : null}

      {!predictions && !isLoading && !error ? (
        <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
          <h3 className="text-[18px] font-extrabold text-[#100943]">
            Birth predictions unavailable
          </h3>
          <p className="mx-auto mt-2 max-w-2xl text-[14px] font-medium leading-6 text-[#5a4b75]">
            Predictions will appear here after the birth chart reading has been generated.
          </p>
        </section>
      ) : null}

      {lifeAreaPredictions.length ? (
        <BirthLifeAreaSelector
          onSelect={onLifeAreaSelect}
          outlookAreas={outlookAreas}
          predictions={lifeAreaPredictions}
          selectedLifeArea={selectedLifeArea}
        />
      ) : null}

      {!isLoading || predictions ? (
        <BirthLifeAreaPredictionPanel prediction={selectedPrediction} />
      ) : null}
    </div>
  );
}
