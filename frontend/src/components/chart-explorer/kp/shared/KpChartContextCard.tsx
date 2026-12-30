import { Info } from "lucide-react";

import { KpChartContextItem } from "../types";

export function KpChartContextCard({ items }: { items: KpChartContextItem[] }) {
  return (
    <aside className="relative h-fit self-start overflow-hidden rounded-xl border border-[#e3dbea] bg-white/94 p-4 shadow-[0_8px_24px_rgba(41,28,69,0.08)]">
      <div className="pointer-events-none absolute bottom-3 right-4 h-24 w-24 opacity-35 sm:h-28 sm:w-28">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(179,122,255,0.3)_0%,rgba(234,220,255,0.16)_45%,rgba(255,255,255,0)_72%)] blur-sm" />
        <img
          alt=""
          aria-hidden="true"
          className="relative h-full w-full object-contain"
          src="/Minimal Lavender Lotus Emblem.png"
        />
      </div>
      <div className="relative flex items-center gap-3">
        <Info aria-hidden="true" className="h-6 w-6 text-[#6120d4]" />
        <h2 className="text-[19px] font-extrabold text-[#100943]">
          Chart Context
        </h2>
      </div>
      <div className="relative mt-4 divide-y divide-[#ded6e8] border-y border-[#ded6e8]">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              className="grid grid-cols-[34px_0.85fr_1.25fr] gap-3 py-3"
              key={item.label}
            >
              <Icon
                aria-hidden="true"
                className={`mt-0.5 h-5 w-5 ${
                  item.tone === "sun" ? "text-[#f4b000]" : "text-[#6422d6]"
                }`}
              />
              <div className="text-[13px] font-medium text-[#4f4269]">
                {item.label}
              </div>
              <div className="text-[13px] font-medium leading-5 text-[#100943]">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
