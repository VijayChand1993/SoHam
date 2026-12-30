import { useMemo, useState } from "react";
import { Home } from "lucide-react";

import { KpChartResponse } from "../../../../../api/kpClient";
import { ChartExplorerMode } from "../../../types";
import { KpChartContextCard } from "../../shared/KpChartContextCard";
import { KpSectionCard } from "../../shared/KpSectionCard";
import { BhavaCuspsTable } from "./BhavaCuspsTable";
import { getBhavaCuspRows, getChartContextItems } from "./bhavaCuspUtils";

export function BhavaCuspsSection({
  kpChart,
  mode
}: {
  kpChart?: KpChartResponse;
  mode?: ChartExplorerMode;
}) {
  const [expandedHouse, setExpandedHouse] = useState<number | null>(null);
  const rows = useMemo(() => getBhavaCuspRows(), []);
  const contextItems = useMemo(
    () => getChartContextItems({ chart: kpChart, mode }),
    [kpChart, mode]
  );

  const handleToggleHouse = (house: number) => {
    setExpandedHouse((current) => (current === house ? null : house));
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.42fr)]">
      <KpSectionCard
        badge="12 Houses"
        icon={Home}
        subtitle="Select any house to explore its complete KP hierarchy."
        title="Bhava Cusps"
      >
        <BhavaCuspsTable
          expandedHouse={expandedHouse}
          onToggleHouse={handleToggleHouse}
          rows={rows}
        />
      </KpSectionCard>

      <KpChartContextCard items={contextItems} />
    </div>
  );
}
