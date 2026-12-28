import { DirectRulingPlanetItem } from "../../../api/kpClient";

export type RulingPlanetsModalProps = {
  isPredictionLoading: boolean;
  items: DirectRulingPlanetItem[];
  onClose: () => void;
  onTodayPrediction: () => void;
  prediction: string;
  predictionError: string;
  title?: string;
};

export type RulingPlanetsTableProps = {
  items: DirectRulingPlanetItem[];
};
