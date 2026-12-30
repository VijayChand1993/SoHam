import { Info } from "lucide-react";

import { SignificatorChain } from "./SignificatorChain";
import { HouseSignificatorDetail } from "./significatorUtils";

export function SignificatorDetailPanel({
  detail
}: {
  detail: HouseSignificatorDetail;
}) {
  const Icon = detail.icon;

  return (
    <div className="border-t border-[#ded6e8] pt-3">
      <div className="flex items-center gap-2.5">
        <Icon aria-hidden="true" className="h-5 w-5 text-[#6422d6] sm:h-6 sm:w-6" />
        <h3 className="text-[16px] font-extrabold text-[#100943] sm:text-[18px]">
          House {detail.house} — {detail.label}
        </h3>
      </div>

      <div className="mt-3 grid overflow-hidden rounded-lg border border-[#ded6e8] bg-white text-[13px] sm:grid-cols-[minmax(160px,0.28fr)_minmax(0,1fr)] sm:text-[14px]">
        <div className="flex items-center gap-2 bg-[#eadcff] px-3 py-2.5 font-medium text-[#100943]">
          Cusp Sub Lord
          <Info aria-hidden="true" className="h-4 w-4 text-[#6422d6]" />
        </div>
        <div className="px-3 py-2.5 font-medium text-[#4b18bd]">
          {detail.cuspSubLord}
        </div>
      </div>

      <div className="mt-3">
        <SignificatorChain chain={detail.chain} />
      </div>
    </div>
  );
}
