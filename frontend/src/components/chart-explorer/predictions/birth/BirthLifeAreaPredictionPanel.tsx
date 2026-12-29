import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  ListChecks,
  NotebookTabs,
  ShieldAlert
} from "lucide-react";

import {
  BirthLifeAreaStatus,
  BirthPredictionsResponse
} from "../../../../api/kpClient";

const statusClasses: Record<BirthLifeAreaStatus, string> = {
  attention: "border-[#ffd6d6] bg-[#ffe8e8] text-[#b42318]",
  mixed: "border-[#ffe4a8] bg-[#fff2cb] text-[#92400e]",
  supportive: "border-[#c7f0d0] bg-[#dcfbe2] text-[#08751b]"
};

type BirthLifeAreaPrediction =
  BirthPredictionsResponse["life_area_predictions"][number];

function SectionList({
  items,
  title,
  tone = "neutral"
}: {
  items: Array<number | string>;
  title: string;
  tone?: "support" | "challenge" | "neutral";
}) {
  const Icon =
    tone === "support" ? CheckCircle2 : tone === "challenge" ? AlertTriangle : ListChecks;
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
    <section className="rounded-xl border border-[#e4dfea] bg-white/88 p-3">
      <div className="flex items-center gap-2">
        <Icon aria-hidden className={`h-4 w-4 ${iconClass}`} />
        <h4 className="text-[14px] font-extrabold text-[#100943]">{title}</h4>
      </div>
      <ul className="mt-2 grid gap-1.5">
        {items.map((item) => (
          <li
            className="flex gap-2 text-[13px] font-medium leading-5 text-[#352568]"
            key={`${title}-${item}`}
          >
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7b3fe4]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function BirthLifeAreaPredictionPanel({
  prediction
}: {
  prediction?: BirthLifeAreaPrediction | null;
}) {
  if (!prediction) {
    return (
      <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <h3 className="text-[18px] font-extrabold text-[#100943]">
          Select a life area
        </h3>
        <p className="mx-auto mt-2 max-w-2xl text-[14px] font-medium leading-6 text-[#5a4b75]">
          Life area details will appear here when prediction data is available.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-[20px] font-extrabold leading-tight text-[#100943]">
            {prediction.title}
          </h3>
          <p className="mt-2 max-w-4xl text-[14px] font-medium leading-6 text-[#25185d]">
            {prediction.summary}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[20px] font-extrabold text-[#100943]">
            {prediction.score}/100
          </span>
          <span
            className={`rounded-lg border px-2.5 py-1 text-[12px] font-extrabold capitalize ${statusClasses[prediction.status]}`}
          >
            {prediction.status}
          </span>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[#dcd3ea] bg-[#fbf9ff] p-4">
        <div className="flex items-center gap-2">
          <NotebookTabs aria-hidden className="h-5 w-5 text-[#5a22c8]" />
          <h4 className="text-[15px] font-extrabold text-[#100943]">
            Prediction
          </h4>
        </div>
        <p className="mt-2 text-[14px] font-semibold leading-6 text-[#100943]">
          {prediction.prediction}
        </p>
      </div>

      <div className="mt-4 grid gap-3 xl:grid-cols-2">
        <SectionList
          items={prediction.supporting_factors}
          title="Supporting factors"
          tone="support"
        />
        <SectionList
          items={prediction.challenging_factors}
          title="Challenging factors"
          tone="challenge"
        />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-2">
        <SectionList
          items={prediction.relevant_houses.map((house) => `House ${house}`)}
          title="Relevant houses"
        />
        <SectionList items={prediction.relevant_planets} title="Relevant planets" />
      </div>

      <div className="mt-3 grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(260px,0.85fr)]">
        <SectionList
          items={prediction.technical_reasoning}
          title="Technical reasoning"
        />
        <section className="rounded-xl border border-[#e4dfea] bg-white/88 p-3">
          <div className="flex items-center gap-2">
            <Clock3 aria-hidden className="h-4 w-4 text-[#5a22c8]" />
            <h4 className="text-[14px] font-extrabold text-[#100943]">
              Timing notes
            </h4>
          </div>
          <ul className="mt-2 grid gap-1.5">
            {prediction.timing_notes.map((item) => (
              <li
                className="flex gap-2 text-[13px] font-medium leading-5 text-[#352568]"
                key={item}
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7b3fe4]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-[#f2d1d1] bg-[#fffafa] p-3">
          <div className="flex items-center gap-2">
            <ShieldAlert aria-hidden className="h-4 w-4 text-[#b45309]" />
            <h4 className="text-[14px] font-extrabold text-[#100943]">
              Limitations
            </h4>
          </div>
          <ul className="mt-2 grid gap-1.5">
            {prediction.limitations.map((item) => (
              <li
                className="flex gap-2 text-[13px] font-medium leading-5 text-[#352568]"
                key={item}
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#b45309]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </section>
  );
}
