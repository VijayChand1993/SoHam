from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


KP_CHART_REQUEST_EXAMPLE = {
    "name": "VJ",
    "birth_datetime": {
        "year": 1993,
        "month": 4,
        "day": 2,
        "hour": 1,
        "minute": 15,
        "second": 0,
    },
    "location": {
        "name": "Pithoragarh",
        "latitude": 29.418,
        "longitude": 80.207,
        "timezone": 5.5,
    },
    "settings": {
        "ayanamsa_mode": "KP",
        "house_cusp_method": 3,
        "use_true_nodes": False,
        "include_western_planets": False,
    },
}

INSTANT_PRASHNA_REQUEST_EXAMPLE = {
    "question": "Will I get a job change in the next 3 months?",
    "location": {
        "name": "Pithoragarh",
        "latitude": 29.418,
        "longitude": 80.207,
        "timezone": 5.5,
    },
    "settings": {
        "ayanamsa_mode": "KP",
        "house_cusp_method": 3,
        "use_true_nodes": False,
        "include_western_planets": False,
    },
}

TODAY_PREDICTION_REQUEST_EXAMPLE = {
    "asc_rashi_lord": {"planet": "Mo", "house": 5, "rashi": "Aries"},
    "moon_placement": {"planet": "Mo", "house": 5, "rashi": "Aries"},
    "moon_star_lord": {"planet": "Su", "house": 11, "rashi": "Libra"},
    "moon_rashi_lord": {"planet": "Ve", "house": 10, "rashi": "Virgo"},
    "day_lord": {"planet": "Ve", "house": 10, "rashi": "Virgo"},
    "transit_node_ke_in_base_rp_sign": {
        "planet": "Ke",
        "house": 8,
        "rashi": "Cancer",
    },
    "transit_node_ra_in_base_rp_sign": {
        "planet": "Ra",
        "house": 10,
        "rashi": "Capricorn",
    },
}

HOUSE_PREDICTION_REQUEST_EXAMPLE = {
    "house_number": 4,
    "mode": "birth_chart",
    "question": None,
    "chart_context": {
        "birth_datetime": {
            "year": 1990,
            "month": 1,
            "day": 1,
            "hour": 10,
            "minute": 30,
            "second": 0,
        },
        "location": {
            "name": "Delhi, India",
            "latitude": 28.6139,
            "longitude": 77.209,
            "timezone": 5.5,
            "elevation": 0,
        },
        "settings": {
            "ayanamsa_mode": "KP",
            "house_cusp_method": 3,
            "use_true_nodes": False,
            "include_western_planets": False,
        },
        "selected_house": {
            "house_number": 4,
            "house_significator": {
                "house_number": 4,
                "source_sub_lord": "Mercury",
                "source_sub_lord_short_name": "Me",
                "levels": [
                    {
                        "level": 1,
                        "items": [
                            {
                                "role": "SUB_LORD",
                                "planet": "Mercury",
                                "short_name": "Me",
                                "occupied_house": 2,
                                "rashi_lord_houses": [7, 9],
                                "significations": [2, 7, 9],
                                "original_planet": None,
                                "original_short_name": None,
                                "is_duplicate_replacement": False,
                                "node_rashi_lord": None,
                            }
                        ],
                    }
                ],
            },
            "occupants": [],
        },
    },
    "options": {
        "include_technical_reasoning": True,
        "include_reference_notes": True,
        "language": "en",
    },
}

VALID_RP_PLANETS = {"Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"}
VALID_RASHIS = {
    "Aries",
    "Taurus",
    "Gemini",
    "Cancer",
    "Leo",
    "Virgo",
    "Libra",
    "Scorpio",
    "Sagittarius",
    "Capricorn",
    "Aquarius",
    "Pisces",
}


class BirthDateTimeRequest(BaseModel):
    year: int = Field(..., ge=1)
    month: int = Field(..., ge=1, le=12)
    day: int = Field(..., ge=1, le=31)
    hour: int = Field(..., ge=0, le=23)
    minute: int = Field(..., ge=0, le=59)
    second: int = Field(0, ge=0, le=59)


class LocationRequest(BaseModel):
    name: str
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    timezone: float = Field(..., ge=-14, le=14)
    elevation: float = 0.0


class CalculationSettingsRequest(BaseModel):
    ayanamsa_mode: str = "KP"
    house_cusp_method: int | str = 3
    use_true_nodes: bool = False
    include_western_planets: bool = False


class KpChartRequest(BaseModel):
    model_config = ConfigDict(json_schema_extra={"example": KP_CHART_REQUEST_EXAMPLE})

    name: str = ""
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )


class InstantPrashnaRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"example": INSTANT_PRASHNA_REQUEST_EXAMPLE}
    )

    question: str = Field(..., min_length=1)
    include_prediction: bool = True
    location: LocationRequest
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )


class RulingPlanetPlacementRequest(BaseModel):
    planet: str
    house: int = Field(..., ge=1, le=12)
    rashi: str

    @field_validator("planet")
    @classmethod
    def validate_planet(cls, value: str) -> str:
        if value not in VALID_RP_PLANETS:
            valid_values = ", ".join(sorted(VALID_RP_PLANETS))
            raise ValueError(f"planet must be one of: {valid_values}")
        return value

    @field_validator("rashi")
    @classmethod
    def validate_rashi(cls, value: str) -> str:
        if value not in VALID_RASHIS:
            valid_values = ", ".join(sorted(VALID_RASHIS))
            raise ValueError(f"rashi must be one of: {valid_values}")
        return value


class TodayPredictionRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"example": TODAY_PREDICTION_REQUEST_EXAMPLE}
    )

    asc_rashi_lord: RulingPlanetPlacementRequest
    moon_placement: RulingPlanetPlacementRequest
    moon_star_lord: RulingPlanetPlacementRequest
    moon_rashi_lord: RulingPlanetPlacementRequest
    day_lord: RulingPlanetPlacementRequest
    transit_node_ke_in_base_rp_sign: RulingPlanetPlacementRequest | None = None
    transit_node_ra_in_base_rp_sign: RulingPlanetPlacementRequest | None = None


class TodayPredictionResponse(BaseModel):
    prediction: str


class HousePredictionOccupantRequest(BaseModel):
    model_config = ConfigDict(extra="allow")

    name: str
    short_name: str | None = None
    rashi_sign: str | None = None
    degree: str | None = None
    bhava_house_number: int | None = Field(None, ge=1, le=12)
    significations: list[int] = Field(default_factory=list)

    @field_validator("significations")
    @classmethod
    def validate_significations(cls, value: list[int]) -> list[int]:
        invalid = [house for house in value if house < 1 or house > 12]
        if invalid:
            raise ValueError("significations must contain house numbers from 1 to 12")
        return value


class RelatedSignificatorPlanetRequest(BaseModel):
    planet: str
    short_name: str
    occupied_house: int | None = Field(None, ge=1, le=12)
    rashi_lord_houses: list[int] = Field(default_factory=list)
    significations: list[int] = Field(default_factory=list)

    @field_validator("rashi_lord_houses", "significations")
    @classmethod
    def validate_house_numbers(cls, value: list[int]) -> list[int]:
        invalid = [house for house in value if house < 1 or house > 12]
        if invalid:
            raise ValueError("house lists must contain house numbers from 1 to 12")
        return value


class SignificatorPlanetRequest(BaseModel):
    role: str
    planet: str
    short_name: str
    occupied_house: int | None = Field(None, ge=1, le=12)
    rashi_lord_houses: list[int] = Field(default_factory=list)
    significations: list[int] = Field(default_factory=list)
    original_planet: str | None = None
    original_short_name: str | None = None
    is_duplicate_replacement: bool = False
    node_rashi_lord: RelatedSignificatorPlanetRequest | None = None

    @field_validator("rashi_lord_houses", "significations")
    @classmethod
    def validate_house_numbers(cls, value: list[int]) -> list[int]:
        invalid = [house for house in value if house < 1 or house > 12]
        if invalid:
            raise ValueError("house lists must contain house numbers from 1 to 12")
        return value


class HouseSignificatorLevelRequest(BaseModel):
    level: int = Field(..., ge=1)
    items: list[SignificatorPlanetRequest]


class HouseSignificatorPredictionContext(BaseModel):
    house_number: int = Field(..., ge=1, le=12)
    source_sub_lord: str
    source_sub_lord_short_name: str
    levels: list[HouseSignificatorLevelRequest]


class SelectedHousePredictionContext(BaseModel):
    house_number: int = Field(..., ge=1, le=12)
    house_significator: HouseSignificatorPredictionContext | None = None
    occupants: list[HousePredictionOccupantRequest] = Field(default_factory=list)


class HousePredictionChartContext(BaseModel):
    birth_datetime: BirthDateTimeRequest | None = None
    location: LocationRequest | None = None
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )
    selected_house: SelectedHousePredictionContext


class HousePredictionOptions(BaseModel):
    include_technical_reasoning: bool = True
    include_reference_notes: bool = True
    language: str = "en"


class HousePredictionRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={"example": HOUSE_PREDICTION_REQUEST_EXAMPLE}
    )

    house_number: int = Field(..., ge=1, le=12)
    mode: Literal["birth_chart", "instant_prashna"] = "birth_chart"
    question: str | None = None
    chart_context: HousePredictionChartContext
    options: HousePredictionOptions = Field(default_factory=HousePredictionOptions)

    @model_validator(mode="after")
    def validate_selected_house_matches(self) -> "HousePredictionRequest":
        selected_house_number = self.chart_context.selected_house.house_number
        if selected_house_number != self.house_number:
            raise ValueError("selected_house.house_number must match house_number")
        house_significator = self.chart_context.selected_house.house_significator
        if house_significator and house_significator.house_number != self.house_number:
            raise ValueError(
                "selected_house.house_significator.house_number must match house_number"
            )
        return self


class HousePredictionSectionsResponse(BaseModel):
    main: str
    sign_lord: str
    star_lord: str
    sub_lord: str
    occupants: str = ""


class HousePredictionMetadataResponse(BaseModel):
    prediction_type: Literal["house_natal"] = "house_natal"
    model: str
    reference_notes_available: bool


class HousePredictionResponse(BaseModel):
    house_number: int
    title: str
    summary: str
    prediction: HousePredictionSectionsResponse
    opportunities: list[str] = Field(default_factory=list)
    cautions: list[str] = Field(default_factory=list)
    technical_reasoning: list[str] = Field(default_factory=list)
    used_reference_notes: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    metadata: HousePredictionMetadataResponse


class KpLordResponse(BaseModel):
    kp_number: int
    rasi_lord: str
    star_lord: str
    sub_lord: str
    sub_sub_lord: str
    sookshma_lord: str
    praana_lord: str
    deha_lord: str


class PositionRowResponse(BaseModel):
    label: str
    sign: str
    sign_index: int
    dms: str
    absolute_longitude: float
    kp: KpLordResponse


class PlanetStateFlagsResponse(BaseModel):
    retrograde: bool = False
    combust: bool = False
    exalted: bool = False
    debilitated: bool = False


class DirectRulingPlanetItemResponse(BaseModel):
    label: str
    role: str
    planet: str
    short_name: str
    state_flags: PlanetStateFlagsResponse
    bhava_house_number: int | None
    house_rashi_lord: str | None
    house_rashi_lord_short_name: str | None
    rashi: str | None
    rashi_number: int | None
    reason: str | None = None


class DirectRulingPlanetsResponse(BaseModel):
    items: list[DirectRulingPlanetItemResponse]
    unique_planets: list[str]


class RulingPlanetsAtTimeRequest(BaseModel):
    calculated_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest = Field(default_factory=CalculationSettingsRequest)


class RulingPlanetsAtTimeResponse(BaseModel):
    calculated_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    direct_ruling_planets: DirectRulingPlanetsResponse


class KpChartResponse(BaseModel):
    name: str
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    cusps: list[PositionRowResponse]
    planets: list[PositionRowResponse]
    direct_ruling_planets: DirectRulingPlanetsResponse


class ChartPlanetResponse(BaseModel):
    name: str
    short_name: str
    sign: str
    sign_index: int
    sign_number: int
    degree: str
    degree_decimal: float
    absolute_longitude: float
    state_flags: PlanetStateFlagsResponse


class D1AscendantResponse(BaseModel):
    sign: str
    sign_index: int
    sign_number: int
    degree: str
    degree_decimal: float
    absolute_longitude: float


class D1HouseResponse(BaseModel):
    house_number: int
    sign: str
    sign_index: int
    sign_number: int
    planets: list[ChartPlanetResponse]


class D1ChartResponse(BaseModel):
    chart: Literal["D-1", "Transit"]
    chart_style: Literal["north_indian"]
    name: str
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    ascendant: D1AscendantResponse
    houses: list[D1HouseResponse]


class ChartPointResponse(BaseModel):
    sign: str
    sign_index: int
    sign_number: int
    degree: str
    degree_decimal: float
    absolute_longitude: float


class BhavaChalitPlanetResponse(BaseModel):
    name: str
    short_name: str
    rashi_sign: str
    rashi_sign_index: int
    rashi_sign_number: int
    degree: str
    degree_decimal: float
    absolute_longitude: float
    bhava_house_number: int
    state_flags: PlanetStateFlagsResponse


class BhavaChalitHouseResponse(BaseModel):
    house_number: int
    display_number: int
    start: ChartPointResponse
    cusp: ChartPointResponse
    end: ChartPointResponse
    planets: list[BhavaChalitPlanetResponse]


class BhavaChalitChartResponse(BaseModel):
    chart: Literal["Bhava Chalit"]
    chart_style: Literal["north_indian"]
    name: str
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    ascendant: ChartPointResponse
    houses: list[BhavaChalitHouseResponse]


class RelatedSignificatorPlanetResponse(BaseModel):
    planet: str
    short_name: str
    occupied_house: int | None
    rashi_lord_houses: list[int]
    significations: list[int]


class SignificatorPlanetResponse(BaseModel):
    role: str
    planet: str
    short_name: str
    occupied_house: int | None
    rashi_lord_houses: list[int]
    significations: list[int]
    original_planet: str | None = None
    original_short_name: str | None = None
    is_duplicate_replacement: bool = False
    node_rashi_lord: RelatedSignificatorPlanetResponse | None = None


class HouseSignificatorLevelResponse(BaseModel):
    level: int
    items: list[SignificatorPlanetResponse]


class HouseSignificatorResponse(BaseModel):
    house_number: int
    source_sub_lord: str
    source_sub_lord_short_name: str
    levels: list[HouseSignificatorLevelResponse]


class HouseSignificatorsChartResponse(BaseModel):
    name: str
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    houses: list[HouseSignificatorResponse]


BirthLifeAreaId = Literal[
    "career",
    "marriage",
    "wealth",
    "home",
    "children",
    "health",
]
BirthLifeAreaStatus = Literal["supportive", "mixed", "attention"]


class BirthChartContextRequest(BaseModel):
    birth_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )
    kp_chart: KpChartResponse | None = None
    d1_chart: D1ChartResponse | None = None
    bhava_chalit_chart: BhavaChalitChartResponse | None = None
    house_significators: HouseSignificatorsChartResponse | None = None


class BirthOverviewRequest(BirthChartContextRequest):
    pass


class BirthChartAtGlanceHighlightResponse(BaseModel):
    label: str
    value: str
    basis: list[str] = Field(default_factory=list)


class BirthChartAtGlanceResponse(BaseModel):
    title: str
    summary: str
    highlights: list[BirthChartAtGlanceHighlightResponse] = Field(
        default_factory=list
    )


class BirthLifeAreaOutlookResponse(BaseModel):
    id: BirthLifeAreaId
    title: str
    score: int = Field(..., ge=0, le=100)
    status: BirthLifeAreaStatus
    summary: str
    key_factors: list[str] = Field(default_factory=list)


class BirthDashaPeriodResponse(BaseModel):
    mahadasha: str
    antardasha: str
    pratyantardasha: str | None = None
    summary: str
    start_date: str | None = None
    end_date: str | None = None


class BirthTodayGuidanceResponse(BaseModel):
    date_label: str
    title: str
    summary: str
    basis_label: str = "Based on today's ruling planets"


class BirthAiMetadataResponse(BaseModel):
    model: str = ""
    generated_at: str = ""


class BirthOverviewResponse(BaseModel):
    chart_at_glance: BirthChartAtGlanceResponse
    life_area_outlook: list[BirthLifeAreaOutlookResponse] = Field(
        default_factory=list
    )
    planetary_period: BirthDashaPeriodResponse
    today_guidance: BirthTodayGuidanceResponse
    metadata: BirthAiMetadataResponse = Field(default_factory=BirthAiMetadataResponse)


class BirthPredictionRequest(BirthChartContextRequest):
    selected_life_area: BirthLifeAreaId | None = None


class BirthPredictionOverviewResponse(BaseModel):
    title: str
    summary: str


class BirthLifeAreaPredictionResponse(BaseModel):
    id: BirthLifeAreaId
    title: str
    summary: str
    prediction: str
    score: int = Field(..., ge=0, le=100)
    status: BirthLifeAreaStatus
    supporting_factors: list[str] = Field(default_factory=list)
    challenging_factors: list[str] = Field(default_factory=list)
    relevant_houses: list[int] = Field(default_factory=list)
    relevant_planets: list[str] = Field(default_factory=list)
    technical_reasoning: list[str] = Field(default_factory=list)
    timing_notes: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)

    @field_validator("relevant_houses")
    @classmethod
    def validate_relevant_houses(cls, value: list[int]) -> list[int]:
        invalid = [house for house in value if house < 1 or house > 12]
        if invalid:
            raise ValueError("relevant_houses must contain house numbers from 1 to 12")
        return value


class BirthPredictionResponse(BaseModel):
    overview: BirthPredictionOverviewResponse
    life_area_predictions: list[BirthLifeAreaPredictionResponse] = Field(
        default_factory=list
    )
    metadata: BirthAiMetadataResponse = Field(default_factory=BirthAiMetadataResponse)


class PrashnaOverviewResponse(BaseModel):
    verdict_tone: Literal["favourable", "mixed", "challenging", "neutral"]
    verdict_label: str
    summary: str
    expectations: list[str] = Field(default_factory=list)
    general_guidance: str
    basis_label: str = "Based on Ruling Planets"


class PrashnaPredictionMetadataResponse(BaseModel):
    model: str = ""
    reference_notes_available: bool = False


class PrashnaPredictionResponse(BaseModel):
    title: str
    summary: str
    answer: str
    supporting_factors: list[str] = Field(default_factory=list)
    challenging_factors: list[str] = Field(default_factory=list)
    detailed_reasoning: list[str] = Field(default_factory=list)
    technical_reasoning: list[str] = Field(default_factory=list)
    limitations: list[str] = Field(default_factory=list)
    metadata: PrashnaPredictionMetadataResponse = Field(
        default_factory=PrashnaPredictionMetadataResponse
    )


class PrashnaRulingPlanetInterpretationRequest(BaseModel):
    question: str = Field(..., min_length=1)
    calculated_datetime: BirthDateTimeRequest | None = None
    location: LocationRequest | None = None
    settings: CalculationSettingsRequest = Field(
        default_factory=CalculationSettingsRequest
    )
    ruling_planets: DirectRulingPlanetsResponse
    kp_chart: KpChartResponse | None = None
    house_significators: HouseSignificatorsChartResponse | None = None


class PrashnaRulingPlanetInterpretationResponse(BaseModel):
    title: str
    summary: str
    question_connection: list[str] = Field(default_factory=list)
    supportive_indications: list[str] = Field(default_factory=list)
    challenging_indications: list[str] = Field(default_factory=list)
    weight: str
    limitations: list[str] = Field(default_factory=list)
    model: str = ""


class InstantPrashnaResponse(BaseModel):
    mode: Literal["instant_prashna"]
    question: str
    calculated_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    kp_chart: KpChartResponse
    d1_chart: D1ChartResponse
    bhava_chalit_chart: BhavaChalitChartResponse
    house_significators: HouseSignificatorsChartResponse
    prashna_overview: PrashnaOverviewResponse | None = None
    prashna_prediction: PrashnaPredictionResponse | None = None


class PlaceSearchResult(BaseModel):
    display_name: str
    city: str = ""
    state: str = ""
    country: str = ""
    latitude: float
    longitude: float
    timezone: float
    elevation: float = 0.0
    source: str = "pyjhora"


class PlaceSearchResponse(BaseModel):
    query: str
    count: int
    results: list[PlaceSearchResult]


class PlaceReverseResponse(BaseModel):
    latitude: float
    longitude: float
    result: PlaceSearchResult | None
    distance_km: float | None


class HealthResponse(BaseModel):
    status: Literal["ok"]
