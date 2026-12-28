import { NorthIndianDiamondChart } from "../../../NorthIndianDiamondChart";
import { OverviewBhavaChartCardProps } from "./types";

export function OverviewBhavaChartCard({
  houses,
  onHouseSelect,
  selectedHouse = null,
  title
}: OverviewBhavaChartCardProps) {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/94 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <h2 className="text-[19px] font-extrabold text-[#100943]">{title}</h2>
      <div className="mx-auto mt-4 aspect-square w-full max-w-[420px]">
        <NorthIndianDiamondChart
          houses={houses}
          selectedHouse={selectedHouse}
          onHouseSelect={onHouseSelect ?? (() => undefined)}
        />
      </div>
    </section>
  );
}
