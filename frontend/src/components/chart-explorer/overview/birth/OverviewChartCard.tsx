import { NorthIndianDiamondChart } from "../../../NorthIndianDiamondChart";
import { OverviewChartCardProps } from "./types";

export function OverviewChartCard({
  actionIcon: ActionIcon,
  actionLabel,
  houses,
  isActionActive = false,
  isActionLoading = false,
  onAction,
  onHouseSelect,
  selectedHouse = null,
  title
}: OverviewChartCardProps) {
  return (
    <section className="rounded-xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-extrabold text-[#080047]">{title}</h2>
        {ActionIcon ? (
          <button
            aria-label={actionLabel}
            aria-pressed={onAction ? isActionActive : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${
              isActionActive
                ? "bg-purple-700 text-white"
                : "bg-purple-50 text-purple-700 hover:bg-purple-100"
            }`}
            disabled={isActionLoading}
            onClick={onAction}
            title={
              actionLabel
                ? `${actionLabel}${isActionActive ? " enabled" : ""}`
                : undefined
            }
            type="button"
          >
            <ActionIcon
              aria-hidden
              className={`h-[18px] w-[18px] ${isActionLoading ? "animate-spin" : ""}`}
            />
          </button>
        ) : null}
      </div>
      <div className="mx-auto w-full max-w-[380px]">
        <NorthIndianDiamondChart
          houses={houses}
          onHouseSelect={onHouseSelect ?? (() => undefined)}
          selectedHouse={selectedHouse}
        />
      </div>
    </section>
  );
}
