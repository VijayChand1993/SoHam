import { ChevronDown, ChevronRight } from "lucide-react";
import { Fragment } from "react";

import { BhavaCuspExpandedPanel } from "./BhavaCuspExpandedPanel";
import { BhavaCuspRow } from "./bhavaCuspUtils";

export function BhavaCuspsTable({
  expandedHouse,
  onToggleHouse,
  rows
}: {
  expandedHouse: number | null;
  onToggleHouse: (house: number) => void;
  rows: BhavaCuspRow[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#dfd5eb]">
      <div className="grid gap-2 p-2 md:hidden">
        {rows.map((row) => {
          const isExpanded = row.house === expandedHouse;
          const Chevron = isExpanded ? ChevronDown : ChevronRight;

          return (
            <div
              className={`rounded-lg border border-[#e7e0ee] ${
                isExpanded ? "bg-[#f0dcff]" : "bg-white"
              }`}
              key={row.house}
            >
              <button
                className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left"
                onClick={() => onToggleHouse(row.house)}
                type="button"
              >
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium text-[#100943]">
                    House {row.house} · {row.sign}
                  </span>
                  <span className="mt-1 block text-[12px] font-medium text-[#5f5377]">
                    {row.cusp} · Star {row.starLord} · Sub {row.subLord}
                  </span>
                </span>
                <Chevron aria-hidden="true" className="h-5 w-5 shrink-0 text-[#100943]" />
              </button>
              {isExpanded ? (
                <div className="px-2 pb-2">
                  <BhavaCuspExpandedPanel row={row} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="bg-[#e9d8ff]">
              {["House", "Cusp", "Sign", "Star Lord", "Sub Lord", ""].map((heading) => (
                <th
                  className="px-4 py-3 text-[13px] font-semibold text-[#150b41]"
                  key={heading || "action"}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isExpanded = row.house === expandedHouse;
              const Chevron = isExpanded ? ChevronDown : ChevronRight;

              return (
                <Fragment key={row.house}>
                  <tr
                    className={`cursor-pointer border-b border-[#e7e0ee] transition ${
                      isExpanded ? "bg-[#dfc0ff]" : "bg-white hover:bg-[#fbf7ff]"
                    }`}
                    onClick={() => onToggleHouse(row.house)}
                  >
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.house}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.cusp}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.sign}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.starLord}
                    </td>
                    <td className="px-4 py-3 text-[15px] font-medium text-[#100943]">
                      {row.subLord}
                    </td>
                    <td className="px-4 py-3 text-right text-[#100943]">
                      <Chevron aria-hidden="true" className="ml-auto h-5 w-5" />
                    </td>
                  </tr>
                  {isExpanded ? (
                    <tr className="border-b border-[#e7e0ee] bg-white">
                      <td className="px-3 py-3" colSpan={6}>
                        <BhavaCuspExpandedPanel row={row} />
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
