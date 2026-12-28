import { CircleDot, Info, Layers, ListTree, MapPinned } from "lucide-react";

import {
  BhavaChalitChartResponse,
  HouseSignificator,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PositionRow,
  SignificatorPlanet
} from "../../../api/kpClient";
import { RulingPlanetsTable } from "../ruling-planets/RulingPlanetsTable";
import { ChartExplorerMode } from "../types";

function SectionHeader({
  icon: Icon,
  title
}: {
  icon: typeof Info;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-3">
      <Icon aria-hidden="true" className="h-5 w-5 text-[#6422d6]" />
      <h2 className="text-[18px] font-extrabold text-[#100943]">{title}</h2>
    </div>
  );
}

function EmptyKpDetails() {
  return (
    <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-5 text-center shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <h2 className="text-[19px] font-extrabold text-[#100943]">KP Details</h2>
      <p className="mx-auto mt-2 max-w-2xl text-[14px] font-medium leading-6 text-[#5a4b75]">
        KP chart details are not available for this chart yet.
      </p>
    </section>
  );
}

function KpCuspsTable({ cusps }: { cusps: PositionRow[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <SectionHeader icon={MapPinned} title="KP Cusps" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              {["Cusp", "Position", "Sign", "Rashi Lord", "Star Lord", "Sub Lord", "Sub-sub"].map((heading) => (
                <th className="px-3 py-3 text-[13px] font-extrabold text-[#201542]" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cusps.map((cusp) => (
              <tr
                className="border-b border-[#eee9f2] bg-white last:border-0"
                key={cusp.label}
              >
                <td className="px-3 py-3 text-[14px] font-extrabold text-[#171035]">
                  {cusp.label}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.dms}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.sign}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.kp.rasi_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.kp.star_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.kp.sub_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {cusp.kp.sub_sub_lord}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function PlanetaryPositionsTable({ planets }: { planets: PositionRow[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <SectionHeader icon={CircleDot} title="Planetary Positions" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[840px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              {["Planet", "Position", "Sign", "Rashi Lord", "Star Lord", "Sub Lord", "Sub-sub"].map((heading) => (
                <th className="px-3 py-3 text-[13px] font-extrabold text-[#201542]" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {planets.map((planet) => (
              <tr
                className="border-b border-[#eee9f2] bg-white last:border-0"
                key={planet.label}
              >
                <td className="px-3 py-3 text-[14px] font-extrabold text-[#171035]">
                  {planet.label}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.dms}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.sign}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.kp.rasi_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.kp.star_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.kp.sub_lord}
                </td>
                <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                  {planet.kp.sub_sub_lord}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function formatPlanetList(items: SignificatorPlanet[]) {
  if (!items.length) {
    return "-";
  }

  return items
    .map((item) => {
      if (item.is_duplicate_replacement && item.original_short_name) {
        return `${item.short_name} (${item.original_short_name})`;
      }

      return item.short_name;
    })
    .join(", ");
}

function getLevelItems(house: HouseSignificator, levelNumber: number) {
  return house.levels.find((level) => level.level === levelNumber)?.items ?? [];
}

function HouseSignificatorsTable({
  bhavaChalitChart,
  houseSignificators
}: {
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators: HouseSignificatorsChartResponse;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
      <SectionHeader icon={ListTree} title="House Significators" />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              {["House", "Sub Lord", "Occupants", "Level 1", "Level 2", "Level 3"].map((heading) => (
                <th className="px-3 py-3 text-[13px] font-extrabold text-[#201542]" key={heading}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {houseSignificators.houses.map((house) => {
              const bhavaHouse = bhavaChalitChart?.houses.find(
                (item) => item.house_number === house.house_number
              );
              const occupants = bhavaHouse?.planets.map((planet) => planet.short_name).join(", ") || "-";

              return (
                <tr
                  className="border-b border-[#eee9f2] bg-white last:border-0"
                  key={house.house_number}
                >
                  <td className="px-3 py-3 text-[14px] font-extrabold text-[#171035]">
                    {house.house_number}
                  </td>
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                    {house.source_sub_lord_short_name}
                  </td>
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                    {occupants}
                  </td>
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                    {formatPlanetList(getLevelItems(house, 1))}
                  </td>
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                    {formatPlanetList(getLevelItems(house, 2))}
                  </td>
                  <td className="px-3 py-3 text-[14px] font-semibold text-[#171035]">
                    {formatPlanetList(getLevelItems(house, 3))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function KpDetailsTab({
  bhavaChalitChart,
  houseSignificators,
  kpChart,
  mode
}: {
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  if (!kpChart) {
    return <EmptyKpDetails />;
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-[#e4dfea] bg-white/92 p-4 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-extrabold text-[#100943]">
              KP Details
            </h2>
            <p className="mt-1 text-[13px] font-semibold text-[#6b5b85]">
              {kpChart.name} · {kpChart.location.name}
            </p>
          </div>
          <span className="rounded-lg border border-[#d7c8f3] bg-[#faf6ff] px-3 py-1 text-[12px] font-extrabold text-[#5a22c8]">
            {mode === "instant_prashna" ? "Instant Prashna" : "Birth Chart"}
          </span>
        </div>
      </section>

      <KpCuspsTable cusps={kpChart.cusps} />
      <PlanetaryPositionsTable planets={kpChart.planets} />

      <section className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92 shadow-[0_5px_16px_rgba(41,28,69,0.08)]">
        <SectionHeader icon={Layers} title="Ruling Planets" />
        <div className="px-4 pb-4">
          <RulingPlanetsTable items={kpChart.direct_ruling_planets.items} />
        </div>
      </section>

      {houseSignificators ? (
        <HouseSignificatorsTable
          bhavaChalitChart={bhavaChalitChart}
          houseSignificators={houseSignificators}
        />
      ) : null}
    </div>
  );
}
