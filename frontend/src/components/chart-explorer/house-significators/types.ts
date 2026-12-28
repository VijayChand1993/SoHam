import {
  BhavaChalitChartResponse,
  BhavaChalitHouse,
  BirthDateTimeRequest,
  HousePredictionRequest,
  HousePredictionResponse,
  HouseSignificator,
  HouseSignificatorsChartResponse,
  KpChartRequest,
  KpChartResponse,
  PositionRow,
  SignificatorPlanet
} from "../../../api/kpClient";

export type HousePredictionMode = NonNullable<HousePredictionRequest["mode"]>;

export type HouseSignificatorLevelRow = {
  label: string;
  level: number;
  planets: SignificatorPlanet[];
  text: string;
};

export type SelectedHouseSignificatorContext = {
  bhavaHouse: BhavaChalitHouse | null;
  cusp: PositionRow | null;
  houseNumber: number;
  houseSignificator: HouseSignificator | null;
};

export type BuildHousePredictionRequestInput = {
  bhavaChalitChart?: BhavaChalitChartResponse;
  birthDateTime?: BirthDateTimeRequest | null;
  houseNumber: number;
  houseSignificators?: HouseSignificatorsChartResponse;
  kpChart?: KpChartResponse;
  location?: KpChartRequest["location"] | null;
  mode?: HousePredictionMode;
  question?: string | null;
  settings?: KpChartRequest["settings"];
};

export type HouseSignificatorsTableProps = {
  bhavaHouse: BhavaChalitHouse | null;
  cusp: PositionRow | null;
  houseNumber: number;
  houseSignificator: HouseSignificator | null;
};

export type HousePredictionResultProps = {
  prediction: HousePredictionResponse;
};

export type HouseSignificatorsModalProps = HouseSignificatorsTableProps & {
  isPredictionLoading: boolean;
  onClose: () => void;
  onGeneratePrediction: () => void;
  prediction?: HousePredictionResponse | null;
  predictionError?: string;
};
