import { ChartExplorerMode } from "../types";
import { ChartHouse } from "../../NorthIndianDiamondChart";
import { ReactNode } from "react";
import {
  BirthDateTimeRequest,
  PrashnaOverviewResponse
} from "../../../api/kpClient";
import {
  BirthChartOverview,
  BirthChartOverviewProps
} from "./birth/BirthChartOverview";
import { PrashnaOverview } from "./PrashnaOverview";

export function OverviewTab({
  birthChartOverview,
  mode,
  onNavigateTab,
  onPrashnaHouseSelect,
  onViewBasis,
  prashnaBasisModal,
  prashnaCalculatedDateTime,
  prashnaHouses,
  prashnaLocationName,
  prashnaOverview,
  prashnaQuestion,
  selectedPrashnaHouse
}: {
  birthChartOverview: BirthChartOverviewProps;
  mode: ChartExplorerMode;
  onNavigateTab?: (tab: string) => void;
  onPrashnaHouseSelect?: (house: number) => void;
  onViewBasis?: () => void;
  prashnaBasisModal?: ReactNode;
  prashnaCalculatedDateTime?: BirthDateTimeRequest;
  prashnaHouses?: ChartHouse[];
  prashnaLocationName?: string;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaQuestion?: string;
  selectedPrashnaHouse?: number | null;
}) {
  if (mode === "instant_prashna") {
    return (
      <PrashnaOverview
        basisModal={prashnaBasisModal}
        calculatedDateTime={prashnaCalculatedDateTime}
        houses={prashnaHouses}
        locationName={prashnaLocationName}
        onHouseSelect={onPrashnaHouseSelect}
        onNavigateTab={onNavigateTab}
        onViewBasis={onViewBasis}
        overview={prashnaOverview}
        question={prashnaQuestion}
        selectedHouse={selectedPrashnaHouse}
      />
    );
  }

  return <BirthChartOverview {...birthChartOverview} />;
}
