import { KpLordHierarchyItem } from "../types";

export function KpLordHierarchy({
  compact = false,
  items,
  title = "KP Lord Hierarchy"
}: {
  compact?: boolean;
  items: KpLordHierarchyItem[];
  title?: string;
}) {
  return (
    <div>
      <h3 className="text-[15px] font-extrabold text-[#100943] sm:text-[16px]">{title}</h3>
      <div className={`${compact ? "mt-2 gap-1.5" : "mt-3 gap-2"} grid sm:grid-cols-2 xl:grid-cols-4`}>
        {items.map((item) => (
          <div
            className={`min-w-0 rounded-lg border border-[#dccdf3] bg-[#fbf8ff] text-center ${
              compact ? "px-2 py-1.5" : "px-2.5 py-2"
            }`}
            key={item.label}
          >
            <div className={`${compact ? "text-[11px]" : "text-[12px]"} font-medium text-[#5f5377]`}>
              {item.label}
            </div>
            <div
              className={`${compact ? "mt-0.5 text-[13px] sm:text-[14px]" : "mt-1 text-[14px] sm:text-[15px]"} truncate font-medium text-[#18075b]`}
              title={item.value}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
