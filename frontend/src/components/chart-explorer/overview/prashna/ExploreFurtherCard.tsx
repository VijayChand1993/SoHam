import { ArrowRight, Layers3 } from "lucide-react";

import { ExploreFurtherCardProps } from "./types";

export function ExploreFurtherCard({ actions, title }: ExploreFurtherCardProps) {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <div className="flex items-center gap-2.5">
        <Layers3 aria-hidden className="h-6 w-6 text-[#6d22dc]" />
        <h2 className="text-[18px] font-extrabold text-[#100943]">{title}</h2>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              className="group flex min-h-22 items-center gap-3 rounded-xl border border-[#eadbff] bg-[#fbf7ff] p-3 text-left shadow-[0_3px_10px_rgba(91,33,182,0.08)] transition hover:border-[#b587e6] hover:bg-[#f4ebff]"
              key={action.label}
              type="button"
              onClick={action.onClick}
            >
              <Icon aria-hidden className="h-6 w-6 shrink-0 text-[#5b21b6]" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-extrabold text-[#100943]">
                  {action.label}
                </span>
                <span className="mt-1 block text-[12px] font-medium leading-4 text-[#241855]">
                  {action.description}
                </span>
              </span>
              <ArrowRight
                aria-hidden
                className="h-4 w-4 shrink-0 text-[#7d45c7] transition group-hover:translate-x-0.5"
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
