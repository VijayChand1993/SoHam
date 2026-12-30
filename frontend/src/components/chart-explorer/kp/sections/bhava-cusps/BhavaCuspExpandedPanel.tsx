import { Home, Layers } from "lucide-react";

import { BhavaCuspRow } from "./bhavaCuspUtils";

export function BhavaCuspExpandedPanel({ row }: { row: BhavaCuspRow }) {
  return (
    <div className="rounded-xl border border-[#e5dbef] bg-white/88 p-2 shadow-inner sm:p-3">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(320px,1fr)]">
        <div className="rounded-xl border border-[#e2d7ef] bg-white p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <Home aria-hidden="true" className="h-5 w-5 text-[#6120d4] sm:h-6 sm:w-6" />
            <h3 className="text-[16px] font-extrabold text-[#100943] sm:text-[18px]">
              House {row.house} — {row.sign}
            </h3>
          </div>
          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#efe3ff] px-4 py-3 sm:mt-4 sm:px-5 sm:py-4">
            <div>
              <div className="text-[12px] font-medium text-[#2f2154]">
                Cusp Degree
              </div>
              <div className="mt-1 text-[21px] font-medium text-[#160852] sm:text-[24px]">
                {row.cusp}
              </div>
            </div>
            <div className="text-[46px] font-medium leading-none text-[#8a61c7]/70 sm:text-[58px]">
              {row.signSymbol}
            </div>
          </div>
          <p className="mt-3 text-[13px] font-medium leading-5 text-[#34264f] sm:mt-4 sm:text-[14px] sm:leading-6">
            {row.meaning}
          </p>
        </div>

        <div className="rounded-xl border border-[#e2d7ef] bg-white p-3 sm:p-4">
          <div className="flex items-center gap-3">
            <Layers aria-hidden="true" className="h-5 w-5 text-[#6120d4]" />
            <h3 className="text-[16px] font-extrabold text-[#100943] sm:text-[17px]">
              KP Lord Hierarchy
            </h3>
          </div>
          <div className="mt-3 overflow-hidden rounded-lg border border-[#d9d1e4]">
            {row.hierarchy.map((item) => (
              <div
                className="grid grid-cols-[minmax(105px,0.75fr)_18px_minmax(0,1fr)] border-b border-[#ded6e8] text-[13px] last:border-0 sm:grid-cols-[minmax(120px,0.75fr)_24px_minmax(0,1fr)] sm:text-[14px]"
                key={item.label}
              >
                <div className="px-2 py-1.5 font-medium text-[#21173f] sm:px-3">
                  {item.label}
                </div>
                <div className="px-1 py-1.5 text-center font-medium text-[#21173f]">
                  :
                </div>
                <div className="truncate px-2 py-1.5 font-medium text-[#100943] sm:px-3" title={item.value}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
