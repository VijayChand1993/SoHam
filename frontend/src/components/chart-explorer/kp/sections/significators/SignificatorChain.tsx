import { ChevronRight, Info, Link } from "lucide-react";

import {
  formatHouseList,
  SignificatorChainItem
} from "./significatorUtils";

function ChainCard({ item }: { item: SignificatorChainItem }) {
  return (
    <div className="min-w-0 flex-1 rounded-lg bg-[#f1e3ff] px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[#d9afff] px-2.5 py-0.5 text-[10px] font-medium text-[#3e1594] sm:text-[11px]">
          Level {item.level}
        </span>
        <span className="min-w-0 text-[12px] font-medium text-[#21173f] sm:text-[13px]">
          {item.role}
        </span>
      </div>
      <div className="mt-2 border-l-2 border-[#b865f2] pl-2.5">
        <div className="text-[15px] font-medium text-[#160852] sm:text-[17px]">
          {item.planet}
        </div>
        <div className="mt-0.5 text-[12px] font-medium text-[#2f2154] sm:text-[13px]">
          Signifies houses: {formatHouseList(item.houses)}
        </div>
      </div>
    </div>
  );
}

export function SignificatorChain({
  chain
}: {
  chain: SignificatorChainItem[];
}) {
  return (
    <div className="rounded-xl border border-[#ded1ea] bg-white/90 p-3">
      <div className="flex items-center gap-2.5">
        <Link aria-hidden="true" className="h-5 w-5 text-[#6422d6]" />
        <h3 className="text-[15px] font-extrabold text-[#100943] sm:text-[16px]">
          Significator Chain
        </h3>
      </div>
      <div className="mt-3 flex flex-col gap-2.5 xl:flex-row xl:items-stretch">
        {chain.map((item, index) => (
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 xl:flex-row xl:items-center" key={`${item.level}-${item.role}`}>
            <ChainCard item={item} />
            {index < chain.length - 1 ? (
              <ChevronRight
                aria-hidden="true"
                className="mx-auto h-5 w-5 shrink-0 rotate-90 text-[#160852] xl:rotate-0"
              />
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-lg bg-[#f0e6ff] px-3 py-2 text-[12px] font-medium leading-5 text-[#24164f]">
        <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#6422d6]" />
        <p>
          The significator chain follows the KP hierarchy: Cusp Sub Lord to Star
          Lord of Sub Lord to Star Lord of the next level. Houses shown here are
          dummy values for the UI draft.
        </p>
      </div>
    </div>
  );
}
