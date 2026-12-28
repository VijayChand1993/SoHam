import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

import { PredictionBriefCardProps, PrashnaVerdictTone } from "./types";

const verdictStyles: Record<PrashnaVerdictTone, { badge: string; heading: string }> = {
  favourable: {
    badge: "border-[#c9efc8] bg-[#edfaed] text-[#09821d]",
    heading: "text-[#069018]"
  },
  mixed: {
    badge: "border-[#f3dfab] bg-[#fff8e2] text-[#946200]",
    heading: "text-[#946200]"
  },
  challenging: {
    badge: "border-[#f2c5bd] bg-[#fff2ef] text-[#b42318]",
    heading: "text-[#b42318]"
  },
  neutral: {
    badge: "border-[#d7d0e3] bg-[#f6f3fa] text-[#4b2a8a]",
    heading: "text-[#3510cb]"
  }
};

export function PredictionBriefCard({
  actionLabel,
  expectations,
  onAction,
  summary,
  title,
  verdictLabel,
  verdictTone
}: PredictionBriefCardProps) {
  const styles = verdictStyles[verdictTone];

  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles aria-hidden className="h-6 w-6 text-[#6d22dc]" />
          <h2 className="text-[18px] font-extrabold text-[#100943]">{title}</h2>
        </div>
        <div className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-extrabold ${styles.badge}`}>
          <CheckCircle2 aria-hidden className="h-4 w-4" />
          {verdictLabel}
        </div>
      </div>

      <h3 className={`mt-4 text-[25px] font-extrabold leading-tight ${styles.heading}`}>
        {verdictLabel}
      </h3>
      <p className="mt-1.5 max-w-4xl text-[14px] font-medium leading-6 text-[#100943]">
        {summary}
      </p>

      <div className="my-4 h-px bg-[#e1dce9]" />

      <h4 className="text-[16px] font-extrabold text-[#100943]">What to expect</h4>
      <div className="mt-2.5 grid gap-2">
        {expectations.map((item) => {
          const Icon = item.icon;
          return (
            <div className="flex items-center gap-3" key={item.text}>
              <span className="grid h-8 w-10 shrink-0 place-items-center rounded-lg bg-[#f0e2ff] text-[#4f16c6]">
                <Icon aria-hidden className="h-4 w-4 stroke-[2.5]" />
              </span>
              <span className="text-[14px] font-medium leading-5 text-[#100943]">
                {item.text}
              </span>
            </div>
          );
        })}
      </div>

      <button
        className="mt-4 flex min-h-10 w-full items-center justify-center gap-3 rounded-lg border-2 border-[#9c62dd] bg-[#fbf7ff] px-4 text-[15px] font-extrabold text-[#100943] transition hover:bg-[#f2e8ff]"
        type="button"
        onClick={onAction}
      >
        {actionLabel}
        <ArrowRight aria-hidden className="h-5 w-5" />
      </button>
    </section>
  );
}
