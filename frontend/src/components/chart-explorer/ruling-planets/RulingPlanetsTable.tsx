import { formatRole } from "./rulingPlanetUtils";
import { RulingPlanetsTableProps } from "./types";

export function RulingPlanetsTable({ items }: RulingPlanetsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#e1dbe8]">
      <table className="w-full min-w-[780px] border-collapse text-left">
        <thead>
          <tr className="bg-[#f0eef6]">
            {["RP", "Planet", "Role", "House", "Rashi"].map((heading) => (
              <th className="px-4 py-3 text-[13px] font-extrabold uppercase tracking-[0.02em] text-[#201542]" key={heading}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.length ? (
            items.map((item, index) => (
              <tr className="border-t border-[#e4deeb]" key={`${item.role}-${item.short_name}-${index}`}>
                <td className="px-4 py-3 text-[15px] font-extrabold text-[#171035]">
                  {item.role.includes("node") ? "Node" : `RP${index + 1}`}
                </td>
                <td className="px-4 py-3 text-[15px] font-extrabold text-[#274968]">
                  {item.short_name}
                  {item.state_flags.retrograde ? " *" : ""}
                </td>
                <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                  {formatRole(item.role)}
                </td>
                <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                  {item.bhava_house_number ?? "-"}
                </td>
                <td className="px-4 py-3 text-[15px] font-semibold text-[#171035]">
                  {item.rashi ?? "-"}
                </td>
              </tr>
            ))
          ) : (
            <tr className="border-t border-[#e4deeb]">
              <td className="px-4 py-3 text-[15px] font-semibold text-[#6a6078]" colSpan={5}>
                Ruling planet details are not available for this chart.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
