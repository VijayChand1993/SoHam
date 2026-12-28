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
  onViewBasis,
  prashnaBasisModal,
  prashnaCalculatedDateTime,
  prashnaHouses,
  prashnaLocationName,
  prashnaOverview,
  prashnaQuestion
}: {
  birthChartOverview: BirthChartOverviewProps;
  mode: ChartExplorerMode;
  onNavigateTab?: (tab: string) => void;
  onViewBasis?: () => void;
  prashnaBasisModal?: ReactNode;
  prashnaCalculatedDateTime?: BirthDateTimeRequest;
  prashnaHouses?: ChartHouse[];
  prashnaLocationName?: string;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaQuestion?: string;
}) {
  if (mode === "instant_prashna") {
    return (
      <PrashnaOverview
        basisModal={prashnaBasisModal}
        calculatedDateTime={prashnaCalculatedDateTime}
        houses={prashnaHouses}
        locationName={prashnaLocationName}
        onNavigateTab={onNavigateTab}
        onViewBasis={onViewBasis}
        overview={prashnaOverview}
        question={prashnaQuestion}
      />
    );
  }

  return <BirthChartOverview {...birthChartOverview} />;
}
