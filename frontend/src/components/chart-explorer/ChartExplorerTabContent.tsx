import { DashaTab } from "./dasha/DashaTab";
import { KpDetailsTab } from "./kp/KpDetailsTab";
import { ChartHouse } from "../NorthIndianDiamondChart";
import { ReactNode } from "react";
import {
  BhavaChalitChartResponse,
  BirthDateTimeRequest,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PrashnaOverviewResponse,
  PrashnaPredictionResponse
} from "../../api/kpClient";
import { BirthChartOverviewProps } from "./overview/birth/BirthChartOverview";
import { OverviewTab } from "./overview/OverviewTab";
import { PlaceholderTab } from "./PlaceholderTab";
import { PredictionsTab } from "./predictions/PredictionsTab";
import { TransitsTab } from "./transits/TransitsTab";
import { ChartExplorerMode } from "./types";
import { VedicDetailsTab } from "./vedic/VedicDetailsTab";

export function ChartExplorerTabContent({
  activeTab,
  birthChartOverview,
  bhavaChalitChart,
  houseSignificators,
  kpChart,
  mode,
  onNavigateTab,
  onPrashnaHouseSelect,
  onViewBasis,
  prashnaBasisModal,
  prashnaCalculatedDateTime,
  prashnaHouses,
  prashnaLocationName,
  prashnaOverview,
  prashnaPrediction,
  prashnaQuestion,
  selectedPrashnaHouse
}: {
  activeTab: string;
  birthChartOverview: BirthChartOverviewProps;
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
  mode: ChartExplorerMode;
  onNavigateTab?: (tab: string) => void;
  onPrashnaHouseSelect?: (house: number) => void;
  onViewBasis?: () => void;
  prashnaBasisModal?: ReactNode;
  prashnaCalculatedDateTime?: BirthDateTimeRequest;
  prashnaHouses?: ChartHouse[];
  prashnaLocationName?: string;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaPrediction?: PrashnaPredictionResponse | null;
  prashnaQuestion?: string;
  selectedPrashnaHouse?: number | null;
}) {
  if (activeTab === "Overview") {
    return (
      <OverviewTab
        birthChartOverview={birthChartOverview}
        mode={mode}
        onNavigateTab={onNavigateTab}
        onPrashnaHouseSelect={onPrashnaHouseSelect}
        onViewBasis={onViewBasis}
        prashnaBasisModal={prashnaBasisModal}
        prashnaCalculatedDateTime={prashnaCalculatedDateTime}
        prashnaHouses={prashnaHouses}
        prashnaLocationName={prashnaLocationName}
        prashnaOverview={prashnaOverview}
        prashnaQuestion={prashnaQuestion}
        selectedPrashnaHouse={selectedPrashnaHouse}
      />
    );
  }

  if (activeTab === "Vedic Details") {
    return <VedicDetailsTab />;
  }

  if (activeTab === "KP Details") {
    return (
      <KpDetailsTab
        bhavaChalitChart={bhavaChalitChart}
        houseSignificators={houseSignificators}
        kpChart={kpChart}
        mode={mode}
      />
    );
  }

  if (activeTab === "Predictions") {
    return (
      <PredictionsTab
        mode={mode}
        prashnaPrediction={prashnaPrediction}
        prashnaQuestion={prashnaQuestion}
      />
    );
  }

  if (activeTab === "Dasha") {
    return <DashaTab />;
  }

  if (activeTab === "Transits") {
    return <TransitsTab />;
  }

  return <PlaceholderTab activeTab={activeTab} />;
}
