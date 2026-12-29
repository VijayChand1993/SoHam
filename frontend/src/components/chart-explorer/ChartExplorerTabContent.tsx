import { DashaTab } from "./dasha/DashaTab";
import { KpDetailsTab } from "./kp/KpDetailsTab";
import { ChartHouse } from "../NorthIndianDiamondChart";
import { ReactNode } from "react";
import {
  BhavaChalitChartResponse,
  BirthDateTimeRequest,
  BirthLifeAreaId,
  BirthOverviewResponse,
  BirthPredictionsResponse,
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
  birthLifeAreaOutlook,
  birthPredictions,
  birthPredictionsError,
  bhavaChalitChart,
  houseSignificators,
  isBirthPredictionsLoading,
  kpChart,
  mode,
  onBirthLifeAreaSelect,
  onNavigateTab,
  onPrashnaHouseSelect,
  onRetryBirthPredictions,
  onViewBasis,
  prashnaBasisModal,
  prashnaCalculatedDateTime,
  prashnaHouses,
  prashnaLocationName,
  prashnaOverview,
  prashnaPrediction,
  prashnaQuestion,
  selectedLifeArea,
  selectedPrashnaHouse
}: {
  activeTab: string;
  birthChartOverview: BirthChartOverviewProps;
  birthLifeAreaOutlook?: BirthOverviewResponse["life_area_outlook"];
  birthPredictions?: BirthPredictionsResponse | null;
  birthPredictionsError?: string;
  bhavaChalitChart?: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  isBirthPredictionsLoading?: boolean;
  kpChart?: KpChartResponse;
  mode: ChartExplorerMode;
  onBirthLifeAreaSelect?: (lifeAreaId: BirthLifeAreaId) => void;
  onNavigateTab?: (tab: string) => void;
  onPrashnaHouseSelect?: (house: number) => void;
  onRetryBirthPredictions?: () => void;
  onViewBasis?: () => void;
  prashnaBasisModal?: ReactNode;
  prashnaCalculatedDateTime?: BirthDateTimeRequest;
  prashnaHouses?: ChartHouse[];
  prashnaLocationName?: string;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaPrediction?: PrashnaPredictionResponse | null;
  prashnaQuestion?: string;
  selectedLifeArea?: BirthLifeAreaId | null;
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
        birthLifeAreaOutlook={birthLifeAreaOutlook}
        birthPredictions={birthPredictions}
        birthPredictionsError={birthPredictionsError}
        isBirthPredictionsLoading={isBirthPredictionsLoading}
        mode={mode}
        onBirthLifeAreaSelect={onBirthLifeAreaSelect}
        onRetryBirthPredictions={onRetryBirthPredictions}
        prashnaPrediction={prashnaPrediction}
        prashnaQuestion={prashnaQuestion}
        selectedLifeArea={selectedLifeArea}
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
