import { buildHouseSignificatorLevelRows } from "./housePredictionUtils";
import { HouseSignificatorsTableProps } from "./types";

function formatOccupants({
  bhavaHouse
}: Pick<HouseSignificatorsTableProps, "bhavaHouse">) {
  const occupants = bhavaHouse?.planets ?? [];
  if (!occupants.length) {
    return "No Bhava occupants";
  }

  return occupants
    .map((planet) => `${planet.short_name} (${planet.name})`)
    .join(", ");
}

export function HouseSignificatorsTable({
  bhavaHouse,
  cusp,
  houseNumber,
  houseSignificator
}: HouseSignificatorsTableProps) {
  const levelRows = buildHouseSignificatorLevelRows(houseSignificator);
  const rows = [
    {
      label: "House",
      value: `House ${houseNumber}`
    },
    {
      label: "Cusp Sub Lord",
      value:
        cusp?.kp.sub_lord ??
        houseSignificator?.source_sub_lord_short_name ??
        "-"
    },
    {
      label: "Occupants",
      value: formatOccupants({ bhavaHouse })
    },
    ...levelRows.map((row) => ({
      label: row.label,
      value: row.text
    }))
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-[#e4dfea] bg-white/92">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="bg-[#eee8ff]">
              <th className="px-4 py-3 text-[13px] font-extrabold text-[#201542]">
                Field
              </th>
              <th className="px-4 py-3 text-[13px] font-extrabold text-[#201542]">
                Details
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                className="border-b border-[#eee9f2] bg-white last:border-0"
                key={row.label}
              >
                <td className="w-[190px] px-4 py-3 text-[13px] font-extrabold text-[#171035]">
                  {row.label}
                </td>
                <td className="px-4 py-3 text-[14px] font-semibold leading-6 text-[#31284b]">
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
