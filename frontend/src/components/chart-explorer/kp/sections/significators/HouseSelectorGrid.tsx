import { HouseSelectorItem } from "./significatorUtils";

export function HouseSelectorGrid({
  houses,
  onSelect,
  selectedHouse
}: {
  houses: HouseSelectorItem[];
  onSelect: (house: number) => void;
  selectedHouse: number;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
      {houses.map((house) => {
        const Icon = house.icon;
        const isSelected = house.house === selectedHouse;

        return (
          <button
            className={`flex min-h-[52px] items-center justify-center gap-2 rounded-lg border px-2 py-1.5 text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8f4df0] sm:min-h-[56px] sm:px-2.5 sm:py-2 ${
              isSelected
                ? "border-[#9e63f2] bg-[#6c23d1] text-white shadow-[0_8px_20px_rgba(84,31,180,0.25)]"
                : "border-[#e0d2ef] bg-white/90 text-[#130947] hover:border-[#b995ea] hover:bg-[#fbf7ff]"
            }`}
            key={house.house}
            onClick={() => onSelect(house.house)}
            type="button"
          >
            <Icon
              aria-hidden="true"
              className={`h-5 w-5 shrink-0 ${isSelected ? "text-white" : "text-[#6422d6]"}`}
            />
            <span>
              <span className="block text-[14px] font-medium sm:text-[15px]">
                H{house.house}
              </span>
              <span className="block text-[11px] font-medium sm:text-[12px]">
                {house.label}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
