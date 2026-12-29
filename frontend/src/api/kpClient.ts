const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

export type PlaceSearchResult = {
  display_name: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: number;
  elevation: number;
  source: string;
};

export type PlaceSearchResponse = {
  query: string;
  count: number;
  results: PlaceSearchResult[];
};

export type PlaceReverseResponse = {
  latitude: number;
  longitude: number;
  result: PlaceSearchResult | null;
  distance_km: number | null;
};

export type BirthDateTimeRequest = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

export type LocationRequest = {
  name: string;
  latitude: number;
  longitude: number;
  timezone: number;
  elevation?: number;
};

export type KpChartRequest = {
  name: string;
  birth_datetime: BirthDateTimeRequest;
  location: LocationRequest;
  settings: {
    ayanamsa_mode: string;
    house_cusp_method: number | string;
    use_true_nodes: boolean;
    include_western_planets: boolean;
  };
};

export type InstantPrashnaRequest = {
  question: string;
  include_prediction?: boolean;
  location: LocationRequest;
  settings: KpChartRequest["settings"];
};

export type PositionRow = {
  label: string;
  sign: string;
  sign_index: number;
  dms: string;
  absolute_longitude: number;
  kp: {
    kp_number: number;
    rasi_lord: string;
    star_lord: string;
    sub_lord: string;
    sub_sub_lord: string;
    sookshma_lord: string;
    praana_lord: string;
    deha_lord: string;
  };
};

export type PlanetStateFlags = {
  retrograde: boolean;
  combust: boolean;
  exalted: boolean;
  debilitated: boolean;
};

export type DirectRulingPlanetItem = {
  label: string;
  role: string;
  planet: string;
  short_name: string;
  state_flags: PlanetStateFlags;
  bhava_house_number: number | null;
  house_rashi_lord: string | null;
  house_rashi_lord_short_name: string | null;
  rashi: string | null;
  rashi_number: number | null;
  reason: string | null;
};

export type DirectRulingPlanets = {
  items: DirectRulingPlanetItem[];
  unique_planets: string[];
};

export type RulingPlanetsAtTimeRequest = {
  calculated_datetime: BirthDateTimeRequest;
  location: LocationRequest;
  settings: KpChartRequest["settings"];
};

export type RulingPlanetsAtTimeResponse = {
  calculated_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  direct_ruling_planets: DirectRulingPlanets;
};

export type KpChartResponse = {
  name: string;
  birth_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  cusps: PositionRow[];
  planets: PositionRow[];
  direct_ruling_planets: DirectRulingPlanets;
};

export type D1ChartPlanet = {
  name: string;
  short_name: string;
  sign: string;
  sign_index: number;
  sign_number: number;
  degree: string;
  degree_decimal: number;
  absolute_longitude: number;
  state_flags: PlanetStateFlags;
};

export type D1Ascendant = {
  sign: string;
  sign_index: number;
  sign_number: number;
  degree: string;
  degree_decimal: number;
  absolute_longitude: number;
};

export type D1House = {
  house_number: number;
  sign: string;
  sign_index: number;
  sign_number: number;
  planets: D1ChartPlanet[];
};

export type D1ChartResponse = {
  chart: "D-1" | "Transit";
  chart_style: "north_indian";
  name: string;
  birth_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  ascendant: D1Ascendant;
  houses: D1House[];
};

export type ChartPoint = {
  sign: string;
  sign_index: number;
  sign_number: number;
  degree: string;
  degree_decimal: number;
  absolute_longitude: number;
};

export type BhavaChalitPlanet = {
  name: string;
  short_name: string;
  rashi_sign: string;
  rashi_sign_index: number;
  rashi_sign_number: number;
  degree: string;
  degree_decimal: number;
  absolute_longitude: number;
  bhava_house_number: number;
  state_flags: PlanetStateFlags;
};

export type BhavaChalitHouse = {
  house_number: number;
  display_number: number;
  start: ChartPoint;
  cusp: ChartPoint;
  end: ChartPoint;
  planets: BhavaChalitPlanet[];
};

export type BhavaChalitChartResponse = {
  chart: "Bhava Chalit";
  chart_style: "north_indian";
  name: string;
  birth_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  ascendant: ChartPoint;
  houses: BhavaChalitHouse[];
};

export type RelatedSignificatorPlanet = {
  planet: string;
  short_name: string;
  occupied_house: number | null;
  rashi_lord_houses: number[];
  significations: number[];
};

export type SignificatorPlanet = {
  role: string;
  planet: string;
  short_name: string;
  occupied_house: number | null;
  rashi_lord_houses: number[];
  significations: number[];
  original_planet: string | null;
  original_short_name: string | null;
  is_duplicate_replacement: boolean;
  node_rashi_lord: RelatedSignificatorPlanet | null;
};

export type HouseSignificatorLevel = {
  level: number;
  items: SignificatorPlanet[];
};

export type HouseSignificator = {
  house_number: number;
  source_sub_lord: string;
  source_sub_lord_short_name: string;
  levels: HouseSignificatorLevel[];
};

export type HouseSignificatorsChartResponse = {
  name: string;
  birth_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  houses: HouseSignificator[];
};

export type PrashnaVerdictTone =
  | "favourable"
  | "mixed"
  | "challenging"
  | "neutral";

export type PrashnaOverviewResponse = {
  verdict_tone: PrashnaVerdictTone;
  verdict_label: string;
  summary: string;
  expectations: string[];
  general_guidance: string;
  basis_label: string;
};

export type PrashnaPredictionMetadataResponse = {
  model: string;
  reference_notes_available: boolean;
};

export type PrashnaPredictionResponse = {
  title: string;
  summary: string;
  answer: string;
  supporting_factors: string[];
  challenging_factors: string[];
  detailed_reasoning: string[];
  technical_reasoning: string[];
  limitations: string[];
  metadata: PrashnaPredictionMetadataResponse;
};

export type PrashnaRulingPlanetInterpretationRequest = {
  question: string;
  calculated_datetime?: BirthDateTimeRequest | null;
  location?: LocationRequest | null;
  settings: KpChartRequest["settings"];
  ruling_planets: DirectRulingPlanets;
  kp_chart?: KpChartResponse | null;
  house_significators?: HouseSignificatorsChartResponse | null;
};

export type PrashnaRulingPlanetInterpretationResponse = {
  title: string;
  summary: string;
  question_connection: string[];
  supportive_indications: string[];
  challenging_indications: string[];
  weight: string;
  limitations: string[];
  model: string;
};

export type InstantPrashnaResponse = {
  mode: "instant_prashna";
  question: string;
  calculated_datetime: BirthDateTimeRequest;
  location: Required<LocationRequest>;
  settings: KpChartRequest["settings"];
  kp_chart: KpChartResponse;
  d1_chart: D1ChartResponse;
  bhava_chalit_chart: BhavaChalitChartResponse;
  house_significators: HouseSignificatorsChartResponse;
  prashna_overview: PrashnaOverviewResponse | null;
  prashna_prediction: PrashnaPredictionResponse | null;
};

export type BirthLifeAreaId =
  | "career"
  | "marriage"
  | "wealth"
  | "home"
  | "children"
  | "health";

export type BirthLifeAreaStatus = "supportive" | "mixed" | "attention";

export type BirthChartContextRequest = {
  birth_datetime: BirthDateTimeRequest;
  location: LocationRequest;
  settings: KpChartRequest["settings"];
  kp_chart?: KpChartResponse | null;
  d1_chart?: D1ChartResponse | null;
  bhava_chalit_chart?: BhavaChalitChartResponse | null;
  house_significators?: HouseSignificatorsChartResponse | null;
};

export type BirthOverviewRequest = BirthChartContextRequest;

export type BirthOverviewResponse = {
  chart_at_glance: {
    title: string;
    summary: string;
    highlights: Array<{
      label: string;
      value: string;
      basis: string[];
    }>;
  };
  life_area_outlook: Array<{
    id: BirthLifeAreaId;
    title: string;
    score: number;
    status: BirthLifeAreaStatus;
    summary: string;
    key_factors: string[];
  }>;
  planetary_period: {
    mahadasha: string;
    antardasha: string;
    pratyantardasha: string | null;
    summary: string;
    start_date: string | null;
    end_date: string | null;
  };
  today_guidance: {
    date_label: string;
    title: string;
    summary: string;
    basis_label: string;
  };
  metadata: {
    model: string;
    generated_at: string;
  };
};

export type BirthPredictionsRequest = BirthChartContextRequest & {
  selected_life_area?: BirthLifeAreaId | null;
};

export type BirthPredictionsResponse = {
  overview: {
    title: string;
    summary: string;
  };
  life_area_predictions: Array<{
    id: BirthLifeAreaId;
    title: string;
    summary: string;
    prediction: string;
    score: number;
    status: BirthLifeAreaStatus;
    supporting_factors: string[];
    challenging_factors: string[];
    relevant_houses: number[];
    relevant_planets: string[];
    technical_reasoning: string[];
    timing_notes: string[];
    limitations: string[];
  }>;
  metadata: {
    model: string;
    generated_at: string;
  };
};

export type RulingPlanetPlacementRequest = {
  planet: string;
  house: number;
  rashi: string;
};

export type TodayPredictionRequest = {
  asc_rashi_lord: RulingPlanetPlacementRequest;
  moon_placement: RulingPlanetPlacementRequest;
  moon_star_lord: RulingPlanetPlacementRequest;
  moon_rashi_lord: RulingPlanetPlacementRequest;
  day_lord: RulingPlanetPlacementRequest;
  transit_node_ke_in_base_rp_sign?: RulingPlanetPlacementRequest;
  transit_node_ra_in_base_rp_sign?: RulingPlanetPlacementRequest;
};

export type TodayPredictionResponse = {
  prediction: string;
};

export type HousePredictionOccupantRequest = {
  name: string;
  short_name?: string | null;
  rashi_sign?: string;
  degree?: string;
  bhava_house_number?: number;
  significations?: number[];
};

export type SelectedHousePredictionContext = {
  house_number: number;
  house_significator?: HouseSignificator | null;
  occupants?: HousePredictionOccupantRequest[];
};

export type HousePredictionRequest = {
  house_number: number;
  mode?: "birth_chart" | "instant_prashna";
  question?: string | null;
  chart_context: {
    birth_datetime?: BirthDateTimeRequest | null;
    location?: LocationRequest | null;
    settings?: KpChartRequest["settings"];
    selected_house: SelectedHousePredictionContext;
  };
  options?: {
    include_technical_reasoning?: boolean;
    include_reference_notes?: boolean;
    language?: string;
  };
};

export type HousePredictionResponse = {
  house_number: number;
  title: string;
  summary: string;
  prediction: {
    main: string;
    sign_lord: string;
    star_lord: string;
    sub_lord: string;
    occupants: string;
  };
  opportunities: string[];
  cautions: string[];
  technical_reasoning: string[];
  used_reference_notes: string[];
  limitations: string[];
  metadata: {
    prediction_type: "house_natal";
    model: string;
    reference_notes_available: boolean;
  };
};

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers
    }
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export function searchPlaces(query: string, limit = 8): Promise<PlaceSearchResponse> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit)
  });

  return requestJson<PlaceSearchResponse>(`/api/places?${params.toString()}`);
}

export function reversePlace(
  latitude: number,
  longitude: number
): Promise<PlaceReverseResponse> {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude)
  });

  return requestJson<PlaceReverseResponse>(
    `/api/places/reverse?${params.toString()}`
  );
}

export function calculateKpChart(payload: KpChartRequest): Promise<KpChartResponse> {
  return requestJson<KpChartResponse>("/api/kp-details", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateD1Chart(payload: KpChartRequest): Promise<D1ChartResponse> {
  return requestJson<D1ChartResponse>("/api/chart/d-1", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      settings: {
        ...payload.settings,
        ayanamsa_mode: "LAHIRI"
      }
    })
  });
}

export function calculateTransitChart(
  payload: KpChartRequest
): Promise<D1ChartResponse> {
  return requestJson<D1ChartResponse>("/api/chart/transit", {
    method: "POST",
    body: JSON.stringify({
      ...payload,
      settings: {
        ...payload.settings,
        ayanamsa_mode: "LAHIRI"
      }
    })
  });
}

export function calculateBhavaChalitChart(
  payload: KpChartRequest
): Promise<BhavaChalitChartResponse> {
  return requestJson<BhavaChalitChartResponse>("/api/chart/bhava-chalit", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateHouseSignificators(
  payload: KpChartRequest
): Promise<HouseSignificatorsChartResponse> {
  return requestJson<HouseSignificatorsChartResponse>("/api/kp/house-significators", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateRulingPlanetsAtTime(
  payload: RulingPlanetsAtTimeRequest
): Promise<RulingPlanetsAtTimeResponse> {
  return requestJson<RulingPlanetsAtTimeResponse>(
    "/api/kp/ruling-planets-at-time",
    {
      method: "POST",
      body: JSON.stringify(payload)
    }
  );
}

export function calculateInstantPrashna(
  payload: InstantPrashnaRequest
): Promise<InstantPrashnaResponse> {
  return requestJson<InstantPrashnaResponse>("/api/kp/instant-prashna", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateTodayPrediction(
  payload: TodayPredictionRequest
): Promise<TodayPredictionResponse> {
  return requestJson<TodayPredictionResponse>("/api/ai/today-prediction-kp", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculatePrashnaRulingPlanetInterpretation(
  payload: PrashnaRulingPlanetInterpretationRequest
): Promise<PrashnaRulingPlanetInterpretationResponse> {
  return requestJson<PrashnaRulingPlanetInterpretationResponse>(
    "/api/ai/prashna-ruling-planets-interpretation",
    {
      method: "POST",
      body: JSON.stringify(payload)
    }
  );
}

export function calculateHousePrediction(
  payload: HousePredictionRequest
): Promise<HousePredictionResponse> {
  return requestJson<HousePredictionResponse>("/api/ai/house-prediction", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateBirthOverview(
  payload: BirthOverviewRequest
): Promise<BirthOverviewResponse> {
  return requestJson<BirthOverviewResponse>("/api/ai/birth-overview", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function calculateBirthPredictions(
  payload: BirthPredictionsRequest
): Promise<BirthPredictionsResponse> {
  return requestJson<BirthPredictionsResponse>("/api/ai/birth-predictions", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
