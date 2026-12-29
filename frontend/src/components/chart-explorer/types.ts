import {
  BhavaChalitChartResponse,
  BirthDateTimeRequest,
  BirthOverviewResponse,
  BirthPredictionsResponse,
  D1ChartResponse,
  HouseSignificatorsChartResponse,
  KpChartResponse,
  PrashnaOverviewResponse,
  PrashnaPredictionResponse
} from "../../api/kpClient";

export type GeneratedBirthChart = {
  birthOverview?: BirthOverviewResponse | null;
  birthPredictions?: BirthPredictionsResponse | null;
  d1Chart: D1ChartResponse;
  bhavaChalitChart: BhavaChalitChartResponse;
  houseSignificators?: HouseSignificatorsChartResponse;
  instantPrashnaDateTime?: BirthDateTimeRequest;
  kpChart?: KpChartResponse;
  prashnaOverview?: PrashnaOverviewResponse | null;
  prashnaPrediction?: PrashnaPredictionResponse | null;
  question?: string;
};

export type SelectedChartKind = "rashi" | "bhava";
export type ChartExplorerMode = "birth_chart" | "instant_prashna";
export type GeneratedChartMode = ChartExplorerMode;
export type SaveStatus = "idle" | "saving" | "saved" | "error";
export type SaveFlowStatus = "idle" | "checking" | "saving";

export type OpenSavedChartMetadata = {
  savedChartId: string;
  title: string;
  openedAt?: string;
};

export type ChartExplorerHeaderState = {
  chartMode: ChartExplorerMode;
  flowStatus: SaveFlowStatus;
  isSaved: boolean;
  isAuthLoading: boolean;
  onSave: () => void;
  saveError: string;
  title: string;
} | null;

export const tabs = [
  "Overview",
  "Vedic Details",
  "KP Details",
  "Predictions",
  "Dasha",
  "Transits"
];

export const tabHashByName: Record<string, string> = {
  Overview: "#overview",
  "Vedic Details": "#vedic",
  "KP Details": "#kp",
  Predictions: "#predictions",
  Dasha: "#dasha",
  Transits: "#transit"
};

const tabByHash: Record<string, string> = Object.fromEntries(
  Object.entries(tabHashByName).map(([tab, hash]) => [hash, tab])
);

export function tabFromHash(hash: string) {
  return tabByHash[hash] ?? "Overview";
}
