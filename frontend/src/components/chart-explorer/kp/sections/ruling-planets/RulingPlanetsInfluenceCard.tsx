import { Sparkles } from "lucide-react";

export function RulingPlanetsInfluenceCard() {
  return (
    <section className="relative overflow-hidden rounded-xl border border-[#e3dbea] bg-white/94 p-5 shadow-[0_8px_24px_rgba(41,28,69,0.08)]">
      <div className="flex items-center gap-3">
        <Sparkles aria-hidden="true" className="h-6 w-6 text-[#6422d6]" />
        <h2 className="text-[20px] font-extrabold text-[#100943]">
          How this influences the guidance
        </h2>
      </div>
      <p className="mt-5 text-[15px] font-medium leading-7 text-[#4d4265]">
        The ruling planets are the primary indicators used in KP to judge the
        direction of the chart. Their house placements, sign positions and
        inter-linkages show the overall direction, timing and strength of the
        indications, which form the basis of the guidance on the Overview.
      </p>
      <div className="pointer-events-none absolute bottom-4 right-5 h-28 w-28 opacity-45 sm:h-32 sm:w-32">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(179,122,255,0.34)_0%,rgba(234,220,255,0.18)_45%,rgba(255,255,255,0)_72%)] blur-sm" />
        <img
          alt=""
          aria-hidden="true"
          className="relative h-full w-full object-contain"
          src="/Minimal Lavender Lotus Emblem.png"
        />
      </div>
    </section>
  );
}
