import {
  BriefcaseBusiness,
  GraduationCap,
  Heart,
  HeartPulse,
  Home,
  WalletCards
} from "lucide-react";

import {
  BirthLifeAreaId,
  BirthLifeAreaStatus,
  BirthOverviewResponse,
  BirthPredictionsResponse
} from "../../../../api/kpClient";

const statusClasses: Record<BirthLifeAreaStatus, string> = {
  attention: "border-[#ffd6d6] bg-[#ffe8e8] text-[#b42318]",
  mixed: "border-[#ffe4a8] bg-[#fff2cb] text-[#92400e]",
  supportive: "border-[#c7f0d0] bg-[#dcfbe2] text-[#08751b]"
};

const iconByLifeArea: Record<BirthLifeAreaId, typeof BriefcaseBusiness> = {
  career: BriefcaseBusiness,
  children: GraduationCap,
  health: HeartPulse,
  home: Home,
  marriage: Heart,
  wealth: WalletCards
};

type BirthLifeAreaPrediction =
  BirthPredictionsResponse["life_area_predictions"][number];
type BirthLifeAreaOutlook = BirthOverviewResponse["life_area_outlook"][number];

export function BirthLifeAreaSelector({
  outlookAreas = [],
  onSelect,
  predictions,
  selectedLifeArea
}: {
  outlookAreas?: BirthLifeAreaOutlook[];
  onSelect?: (lifeAreaId: BirthLifeAreaId) => void;
  predictions: BirthLifeAreaPrediction[];
  selectedLifeArea?: BirthLifeAreaId | null;
}) {
  if (!predictions.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-[18px] font-extrabold text-[#100943]">
          Life Area Predictions
        </h3>
        <span className="text-[12px] font-bold text-[#6b5b85]">
          Select an area to review details
        </span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {predictions.map((prediction) => {
          const outlookArea = outlookAreas.find((area) => area.id === prediction.id);
          const Icon = iconByLifeArea[prediction.id];
          const isSelected =
            prediction.id === selectedLifeArea ||
            (!selectedLifeArea && prediction.id === predictions[0]?.id);
          const title = outlookArea?.title ?? prediction.title;
          const score = outlookArea?.score ?? prediction.score;
          const status = outlookArea?.status ?? prediction.status;
          const summary = outlookArea?.summary ?? prediction.summary;

          return (
            <button
              className={`min-h-[118px] rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:border-[#9d6df2] hover:shadow-[0_8px_22px_rgba(90,34,200,0.12)] ${
                isSelected
                  ? "border-[#8d57e8] bg-[#fbf8ff] shadow-[0_8px_22px_rgba(90,34,200,0.12)]"
                  : "border-[#e4dfea] bg-white"
              }`}
              key={prediction.id}
              onClick={() => onSelect?.(prediction.id)}
              type="button"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Icon aria-hidden className="h-5 w-5 text-[#5a22c8]" />
                  <span className="text-[15px] font-extrabold leading-tight text-[#100943]">
                    {title}
                  </span>
                </div>
                <span
                  className={`shrink-0 rounded-lg border px-2 py-1 text-[11px] font-extrabold capitalize ${statusClasses[status]}`}
                >
                  {status}
                </span>
              </div>
              <div className="mt-3 text-[20px] font-extrabold text-[#100943]">
                {score}/100
              </div>
              <p className="mt-1 line-clamp-2 text-[13px] font-medium leading-5 text-[#5a4b75]">
                {summary}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
