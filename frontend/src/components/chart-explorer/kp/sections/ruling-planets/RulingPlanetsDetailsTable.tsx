import { RulingPlanetDetail } from "./rulingPlanetsUtils";

export function RulingPlanetsDetailsTable({
  items
}: {
  items: RulingPlanetDetail[];
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#dfd5eb]">
      <div className="grid gap-2 p-2 md:hidden">
        {items.map((item) => (
          <div className="rounded-lg border border-[#e7e0ee] bg-white p-3" key={item.role}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="rounded-full bg-[#eadcff] px-2.5 py-1 text-[12px] font-medium text-[#4a159e]">
                  {item.role}
                </span>
                <span className={`w-7 text-center text-[28px] leading-none ${item.symbolClassName}`}>
                  {item.symbol}
                </span>
                <span className="text-[14px] font-medium text-[#100943]">
                  {item.planet}
                </span>
              </div>
              <div className="text-right text-[12px] font-medium text-[#5f5377]">
                H{item.house} · {item.sign}
              </div>
            </div>
            <p className="mt-3 text-[13px] font-medium leading-5 text-[#24164f]">
              {item.influence}
            </p>
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="bg-[#e9d8ff]">
              {["Role", "Planet", "House", "Sign", "Influence"].map((heading) => (
                <th
                  className="px-4 py-3 text-[13px] font-semibold text-[#150b41]"
                  key={heading}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                className="border-b border-[#e7e0ee] bg-white last:border-0"
                key={item.role}
              >
                <td className="px-4 py-4">
                  <span className="rounded-full bg-[#eadcff] px-3 py-1 text-[13px] font-medium text-[#4a159e]">
                    {item.role}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 text-center text-[28px] leading-none ${item.symbolClassName}`}>
                      {item.symbol}
                    </span>
                    <span className="text-[15px] font-medium text-[#100943]">
                      {item.planet}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-[15px] font-medium text-[#100943]">
                  {item.house}
                </td>
                <td className="px-4 py-4 text-[15px] font-medium text-[#100943]">
                  {item.sign}
                </td>
                <td className="max-w-[360px] px-4 py-4 text-[14px] font-medium leading-6 text-[#24164f]">
                  {item.influence}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
