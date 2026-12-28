import { ArrowRight, CircleHelp, Sun } from "lucide-react";

import { GeneralGuidanceCardProps } from "./types";

export function GeneralGuidanceCard({
  actionLabel,
  basisLabel,
  body,
  onAction,
  title
}: GeneralGuidanceCardProps) {
  return (
    <section className="rounded-xl border border-[#eadfc8] bg-[#fff9ea] p-4 shadow-[0_5px_16px_rgba(41,28,69,0.07)]">
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="flex items-center gap-2.5">
            <Sun aria-hidden className="h-6 w-6 text-[#ff8a00]" />
            <h2 className="text-[18px] font-extrabold text-[#100943]">{title}</h2>
          </div>
          <p className="mt-2 text-[14px] font-medium leading-6 text-[#100943]">
            {body}
          </p>
        </div>
        <div className="border-t border-[#ded7cf] pt-3 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[#100943]">
            <CircleHelp aria-hidden className="h-4 w-4 text-[#3510cb]" />
            {basisLabel}
          </div>
          <button
            className="mt-3 flex min-h-9 w-full items-center justify-center gap-2.5 rounded-lg border-2 border-[#a66fe0] bg-white/70 px-4 text-[14px] font-extrabold text-[#100943] transition hover:bg-[#f7edff]"
            type="button"
            onClick={onAction}
          >
            {actionLabel}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
