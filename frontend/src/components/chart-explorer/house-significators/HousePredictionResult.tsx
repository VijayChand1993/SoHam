import { Sparkles } from "lucide-react";

import { HousePredictionResultProps } from "./types";

function TextBlock({ label, value }: { label: string; value?: string }) {
  if (!value) {
    return null;
  }

  return (
    <section className="rounded-xl border border-[#eee8f4] bg-[#fbf9fd] px-4 py-3">
      <h4 className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#5b21b6]">
        {label}
      </h4>
      <p className="mt-1 text-[14px] font-semibold leading-6 text-[#2f2942]">
        {value}
      </p>
    </section>
  );
}

function ListBlock({ items, label }: { items: string[]; label: string }) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-[#eee8f4] bg-white px-4 py-3">
      <h4 className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#5b21b6]">
        {label}
      </h4>
      <ul className="mt-2 grid gap-2">
        {items.map((item) => (
          <li
            className="rounded-lg bg-[#fbf9fd] px-3 py-2 text-[13px] font-semibold leading-6 text-[#2f2942]"
            key={item}
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HousePredictionResult({
  prediction
}: HousePredictionResultProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#ded6e8] bg-white shadow-[0_10px_28px_rgba(30,20,61,0.08)]">
      <div className="border-b border-[#eee8f4] bg-[#f7f2fc] px-5 py-4">
        <div className="flex items-center gap-2 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#5b21b6]">
          <Sparkles aria-hidden="true" className="h-4 w-4" />
          House Prediction
        </div>
        <h3 className="mt-1 text-[20px] font-extrabold leading-tight text-[#171035]">
          {prediction.title}
        </h3>
        <p className="mt-2 text-[14px] font-semibold leading-6 text-[#5a4b75]">
          {prediction.summary}
        </p>
      </div>
      <div className="grid gap-3 px-5 py-4">
        <TextBlock label="Main Prediction" value={prediction.prediction.main} />
        <div className="grid gap-3 md:grid-cols-3">
          <TextBlock label="Sign Lord" value={prediction.prediction.sign_lord} />
          <TextBlock label="Star Lord" value={prediction.prediction.star_lord} />
          <TextBlock label="Sub Lord" value={prediction.prediction.sub_lord} />
        </div>
        <TextBlock label="Occupants" value={prediction.prediction.occupants} />
        <ListBlock items={prediction.opportunities} label="Opportunities" />
        <ListBlock items={prediction.cautions} label="Cautions" />
        <ListBlock
          items={prediction.technical_reasoning}
          label="Technical Reasoning"
        />
        <ListBlock items={prediction.limitations} label="Limitations" />
      </div>
    </div>
  );
}
