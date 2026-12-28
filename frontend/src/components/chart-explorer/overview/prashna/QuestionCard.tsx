import { CalendarDays, CircleHelp, MapPin } from "lucide-react";

import { QuestionCardProps } from "./types";

export function QuestionCard({
  askedAtLabel,
  locationLabel,
  question,
  title
}: QuestionCardProps) {
  return (
    <section className="rounded-xl border border-[#e7e1ed] bg-white/94 p-2.5 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="relative overflow-hidden rounded-lg bg-[#f3eafb] px-4 py-3">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-[linear-gradient(135deg,transparent_42%,rgba(176,141,221,0.26)_42%,rgba(176,141,221,0.26)_58%,transparent_58%)] opacity-70" />
        <div className="relative flex gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#dec8fb] text-[#4f16c6] shadow-[inset_0_0_0_5px_rgba(255,255,255,0.34)]">
            <CircleHelp aria-hidden className="h-5 w-5 stroke-[2.7]" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-extrabold text-[#100943]">
              {title}
            </h2>
            <p className="mt-1.5 text-[20px] font-extrabold leading-tight text-[#090461] sm:text-[22px]">
              {question}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-semibold text-[#171035] sm:text-[14px]">
              <span className="inline-flex items-center gap-2">
                <CalendarDays aria-hidden className="h-4 w-4 text-[#4f16c6]" />
                {askedAtLabel}
              </span>
              <span aria-hidden className="hidden text-[#4f16c6] sm:inline">•</span>
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden className="h-4 w-4 text-[#4f16c6]" />
                {locationLabel}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
