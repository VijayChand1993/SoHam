import { Info } from "lucide-react";

import { KpLordHierarchy } from "../../shared/KpLordHierarchy";
import { KpStatusBadge } from "../../shared/KpStatusBadge";
import { PlanetaryPositionRow } from "./planetaryPositionUtils";

export function PlanetaryPositionExpandedPanel({
  row
}: {
  row: PlanetaryPositionRow;
}) {
  return (
    <div className="rounded-xl border border-[#d9bdf8] bg-[#fbf7ff] p-2.5 sm:p-3">
      <div className="grid gap-3 lg:grid-cols-[190px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)]">
        <div className="flex items-center gap-3 border-b border-[#d9cdea] pb-3 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf9ef] sm:h-14 sm:w-14">
            <span className={`text-[32px] leading-none sm:text-[38px] ${row.symbolClassName}`}>
              {row.symbol}
            </span>
          </div>
          <div>
            <h3 className="text-[18px] font-extrabold text-[#100943] sm:text-[20px]">
              {row.planet}
            </h3>
            <p className="mt-0.5 text-[13px] font-medium text-[#24164f] sm:text-[14px]">
              in {row.sign}
            </p>
            <div className="mt-2">
              <KpStatusBadge tone={row.statusTone}>{row.status}</KpStatusBadge>
            </div>
          </div>
        </div>

        <div>
          <KpLordHierarchy
            compact
            items={row.hierarchy}
            title={`KP Lord Hierarchy for ${row.planet}`}
          />
          <div className="mt-3 flex items-start gap-1.5 text-[13px] font-medium leading-5 text-[#24164f]">
            <Info
              aria-hidden="true"
              className="mt-1 h-4 w-4 shrink-0 text-[#6422d6]"
            />
            <p>{row.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
