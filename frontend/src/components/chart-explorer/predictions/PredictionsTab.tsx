import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  HelpCircle,
  ListChecks,
  Sparkles
} from "lucide-react";

import {
  BirthLifeAreaId,
  BirthOverviewResponse,
  BirthPredictionsResponse,
  PrashnaPredictionResponse
} from "../../../api/kpClient";
import { ChartExplorerMode } from "../types";
import { BirthPredictionsTab } from "./birth/BirthPredictionsTab";

function BulletSection({
  items,
  title,
  tone = "neutral"
}: {
  items: string[];
  title: string;
  tone?: "support" | "challenge" | "neutral";
}) {
  const Icon = tone === "support" ? CheckCircle2 : tone === "challenge" ? AlertTriangle : ListChecks;
  const iconClass =
    tone === "support"
      ? "text-[#09821d]"
      : tone === "challenge"
        ? "text-[#b45309]"
        : "text-[#5a22c8]";

  if (!items.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex items-center gap-2.5">
        <Icon aria-hidden className={`h-5 w-5 ${iconClass}`} />
        <h3 className="text-[17px] font-extrabold text-[#100943]">{title}</h3>
      </div>
      <ul className="mt-3 grid gap-2.5">
        {items.map((item) => (
          <li className="flex gap-2.5 text-[14px] font-medium leading-6 text-[#25185d]" key={item}>
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7b3fe4]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PrashnaPredictionTab({
  prediction,
  question
}: {
  prediction?: PrashnaPredictionResponse | null;
  question?: string;
}) {
  if (!prediction) {
    return (
      <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <h2 className="text-[19px] font-extrabold text-[#100943]">
          Prashna Prediction Unavailable
        </h2>
        {question ? (
          <p className="mx-auto mt-1 max-w-2xl text-[13px] font-semibold text-[#6b5b85]">
            {question}
          </p>
        ) : null}
        <p className="mx-auto mt-2 max-w-2xl text-[14px] font-medium leading-6 text-[#5a4b75]">
          This chart does not include generated prediction details. The KP chart,
          ruling planets and house significators can still be reviewed in KP Details.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f0e2ff] text-[#5a22c8]">
              <Sparkles aria-hidden className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[20px] font-extrabold leading-tight text-[#100943]">
                {prediction.title}
              </h2>
              {question ? (
                <p className="mt-1 text-[13px] font-semibold text-[#6b5b85]">
                  {question}
                </p>
              ) : null}
            </div>
          </div>
          <span className="rounded-lg border border-[#d7c8f3] bg-[#faf6ff] px-3 py-1 text-[12px] font-extrabold text-[#5a22c8]">
            Instant Prashna
          </span>
        </div>

        <p className="mt-4 text-[14px] font-medium leading-6 text-[#25185d]">
          {prediction.summary}
        </p>

        <div className="mt-4 rounded-xl border border-[#dcd3ea] bg-[#fbf9ff] p-4">
          <div className="flex items-center gap-2.5">
            <HelpCircle aria-hidden className="h-5 w-5 text-[#5a22c8]" />
            <h3 className="text-[16px] font-extrabold text-[#100943]">
              Direct answer
            </h3>
          </div>
          <p className="mt-2 text-[15px] font-semibold leading-6 text-[#100943]">
            {prediction.answer}
          </p>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <BulletSection
          items={prediction.supporting_factors}
          title="Supporting factors"
          tone="support"
        />
        <BulletSection
          items={prediction.challenging_factors}
          title="Challenging factors"
          tone="challenge"
        />
      </div>

      <BulletSection
        items={prediction.detailed_reasoning}
        title="Detailed reasoning"
      />

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
        <BulletSection
          items={prediction.technical_reasoning}
          title="Technical reasoning"
        />
        <BulletSection
          items={prediction.limitations}
          title="Limitations"
          tone="challenge"
        />
      </section>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#e4dfea] bg-white/75 px-4 py-3 text-[13px] font-medium text-[#5a4b75]">
        <ClipboardList aria-hidden className="h-4 w-4 text-[#5a22c8]" />
        <span>Model: {prediction.metadata.model}</span>
        <span className="hidden h-1 w-1 rounded-full bg-[#b7aac8] sm:block" />
        <span>
          Reference notes {prediction.metadata.reference_notes_available ? "available" : "not available"}
        </span>
      </div>
    </div>
  );
}

export function PredictionsTab({
  birthLifeAreaOutlook,
  birthPredictions,
  birthPredictionsError,
  isBirthPredictionsLoading,
  mode = "birth_chart",
  onBirthLifeAreaSelect,
  onRetryBirthPredictions,
  prashnaPrediction,
  prashnaQuestion,
  selectedLifeArea
}: {
  birthLifeAreaOutlook?: BirthOverviewResponse["life_area_outlook"];
  birthPredictions?: BirthPredictionsResponse | null;
  birthPredictionsError?: string;
  isBirthPredictionsLoading?: boolean;
  mode?: ChartExplorerMode;
  onBirthLifeAreaSelect?: (lifeAreaId: BirthLifeAreaId) => void;
  onRetryBirthPredictions?: () => void;
  prashnaPrediction?: PrashnaPredictionResponse | null;
  prashnaQuestion?: string;
  selectedLifeArea?: BirthLifeAreaId | null;
}) {
  if (mode === "instant_prashna") {
    return (
      <PrashnaPredictionTab
        prediction={prashnaPrediction}
        question={prashnaQuestion}
      />
    );
  }

  return (
    <BirthPredictionsTab
      error={birthPredictionsError}
      isLoading={isBirthPredictionsLoading}
      onLifeAreaSelect={onBirthLifeAreaSelect}
      onRetry={onRetryBirthPredictions}
      outlookAreas={birthLifeAreaOutlook}
      predictions={birthPredictions}
      selectedLifeArea={selectedLifeArea}
    />
  );
}
