import { Fragment } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

import { KpStatusBadge } from "../../shared/KpStatusBadge";
import { PlanetaryPositionExpandedPanel } from "./PlanetaryPositionExpandedPanel";
import { PlanetaryPositionRow } from "./planetaryPositionUtils";

export function PlanetaryPositionsTable({
  expandedPlanet,
  onTogglePlanet,
  rows
}: {
  expandedPlanet: string | null;
  onTogglePlanet: (planetId: string) => void;
  rows: PlanetaryPositionRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#dfd5eb]">
      <div className="grid gap-2 p-2 md:hidden">
        {rows.map((row) => {
          const isExpanded = row.id === expandedPlanet;
          const Chevron = isExpanded ? ChevronDown : ChevronRight;

          return (
            <div
              className={`rounded-lg border border-[#e7e0ee] ${
                isExpanded ? "bg-[#f0dcff]" : "bg-white"
              }`}
              key={row.id}
            >
              <button
                className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left"
                onClick={() => onTogglePlanet(row.id)}
                type="button"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`w-7 text-center text-[26px] leading-none ${row.symbolClassName}`}>
                    {row.symbol}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-[#100943]">
                      {row.planet} · {row.sign}
                    </span>
                    <span className="mt-1 block text-[12px] font-medium text-[#5f5377]">
                      {row.degree} · Star {row.starLord} · Sub {row.subLord}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <KpStatusBadge tone={row.statusTone}>{row.status}</KpStatusBadge>
                  <Chevron aria-hidden="true" className="h-5 w-5 text-[#100943]" />
                </span>
              </button>
              {isExpanded ? (
                <div className="px-2 pb-2">
                  <PlanetaryPositionExpandedPanel row={row} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="bg-[#e9d8ff]">
              {["Planet", "Sign", "Degree", "Star Lord", "Sub Lord", "Status", ""].map(
                (heading) => (
                  <th
                    className="px-4 py-3 text-[13px] font-semibold text-[#150b41]"
                    key={heading || "action"}
                  >
                    {heading}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isExpanded = row.id === expandedPlanet;
              const Chevron = isExpanded ? ChevronDown : ChevronRight;

              return (
                <Fragment key={row.id}>
                  <tr
                    className={`cursor-pointer border-b border-[#e7e0ee] transition ${
                      isExpanded ? "bg-[#dfc0ff]" : "bg-white hover:bg-[#fbf7ff]"
                    }`}
                    onClick={() => onTogglePlanet(row.id)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className={`w-8 text-center text-[28px] leading-none ${row.symbolClassName}`}>
                          {row.symbol}
                        </span>
                        <span className="text-[15px] font-medium text-[#100943]">
                          {row.planet}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.sign}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.degree}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.starLord}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.subLord}
                    </td>
                    <td className="px-4 py-3">
                      <KpStatusBadge tone={row.statusTone}>{row.status}</KpStatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right text-[#100943]">
                      <Chevron aria-hidden="true" className="ml-auto h-5 w-5" />
                    </td>
                  </tr>
                  {isExpanded ? (
                    <tr className="border-b border-[#e7e0ee] bg-white">
                      <td className="px-3 py-4" colSpan={7}>
                        <PlanetaryPositionExpandedPanel row={row} />
                      </td>
                    </tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
