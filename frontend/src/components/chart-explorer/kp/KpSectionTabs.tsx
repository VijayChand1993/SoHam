import { BarChart3, Crown, Home, Network } from "lucide-react";

import { KpDetailsSection, KpSectionTab } from "./types";

const sectionTabs: KpSectionTab[] = [
  { id: "bhava_cusps", icon: Home, label: "Bhava Cusps" },
  { id: "planetary_positions", icon: BarChart3, label: "Planetary Positions" },
  { id: "significators", icon: Network, label: "Significators" },
  { id: "ruling_planets", icon: Crown, label: "Ruling Planets" }
];

export function KpSectionTabs({
  onChange,
  value
}: {
  onChange: (section: KpDetailsSection) => void;
  value: KpDetailsSection;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-[#d9d2e6] bg-white/80 shadow-[0_4px_14px_rgba(38,25,65,0.05)]">
      <div className="grid grid-cols-2 divide-x divide-y divide-[#ded6ea] xl:grid-cols-4 xl:divide-y-0">
        {sectionTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.id === value;

          return (
            <button
              className={`flex min-h-10 items-center justify-center gap-1.5 px-2 py-2 text-[12px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7b3be1] sm:min-h-11 sm:gap-2 sm:px-3 sm:text-[13px] ${
                isActive
                  ? "bg-[#ead4ff] text-[#140947] shadow-[inset_0_0_0_1px_rgba(123,59,225,0.12)]"
                  : "bg-white/45 text-[#130947] hover:bg-[#f6efff]"
              }`}
              key={tab.id}
              onClick={() => onChange(tab.id)}
              type="button"
            >
              <Icon aria-hidden="true" className="h-4 w-4 text-[#6422d6] sm:h-[18px] sm:w-[18px]" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
