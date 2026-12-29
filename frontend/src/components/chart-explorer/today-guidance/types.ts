import {
  BirthDateTimeRequest,
  DirectRulingPlanets,
  KpChartRequest,
  LocationRequest,
  RulingPlanetsAtTimeResponse
} from "../../../api/kpClient";

export type TodayGuidanceBasisFormValue = {
  calculatedDateTime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
};

export type TodayGuidanceBasisResult = {
  rulingPlanets: DirectRulingPlanets | null;
  rulingPlanetsResponse?: RulingPlanetsAtTimeResponse | null;
  prediction: string;
};
