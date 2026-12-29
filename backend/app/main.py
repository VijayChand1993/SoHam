from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.models import (
    BhavaChalitChartResponse,
    BirthOverviewRequest,
    BirthOverviewResponse,
    BirthPredictionRequest,
    BirthPredictionResponse,
    D1ChartResponse,
    HealthResponse,
    HousePredictionRequest,
    HousePredictionResponse,
    HouseSignificatorsChartResponse,
    InstantPrashnaRequest,
    InstantPrashnaResponse,
    KpChartRequest,
    KpChartResponse,
    PlaceReverseResponse,
    PlaceSearchResponse,
    PrashnaRulingPlanetInterpretationRequest,
    PrashnaRulingPlanetInterpretationResponse,
    RulingPlanetsAtTimeRequest,
    RulingPlanetsAtTimeResponse,
    TodayPredictionRequest,
    TodayPredictionResponse,
)
from app.routers.auth import router as auth_router
from app.routers.saved_charts import router as saved_charts_router
from app.services.ai_predictions import (
    calculate_house_prediction_response,
    calculate_today_prediction_response,
)
from app.services.birth_overview import calculate_birth_overview_response
from app.services.birth_predictions import calculate_birth_prediction_response
from app.services.kp_calculator import (
    calculate_bhava_chalit_chart_response,
    calculate_chart_response,
    calculate_d1_chart_response,
    calculate_house_significators_response,
    calculate_instant_prashna_response,
    calculate_ruling_planets_at_time_response,
    calculate_transit_chart_response,
)
from app.services.places import nearest_place, search_places
from app.services.prashna_predictions import (
    calculate_prashna_ruling_planet_interpretation_response,
)

app = FastAPI(title="SoHam API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1):\d+",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(saved_charts_router)


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    return HealthResponse(status="ok")


@app.get("/api/places", response_model=PlaceSearchResponse)
def places(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=25),
) -> PlaceSearchResponse:
    try:
        results = search_places(q, limit)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return PlaceSearchResponse(query=q, count=len(results), results=results)


@app.get("/api/places/reverse", response_model=PlaceReverseResponse)
def reverse_place(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
) -> PlaceReverseResponse:
    try:
        result, distance_km = nearest_place(lat, lon)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc

    return PlaceReverseResponse(
        latitude=lat,
        longitude=lon,
        result=result,
        distance_km=round(distance_km, 3),
    )


@app.post("/api/kp-details", response_model=KpChartResponse)
def kp_chart(request: KpChartRequest) -> KpChartResponse:
    try:
        return calculate_chart_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/chart/d-1", response_model=D1ChartResponse)
def d1_chart(request: KpChartRequest) -> D1ChartResponse:
    try:
        return calculate_d1_chart_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/chart/transit", response_model=D1ChartResponse)
def transit_chart(request: KpChartRequest) -> D1ChartResponse:
    try:
        return calculate_transit_chart_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/chart/bhava-chalit", response_model=BhavaChalitChartResponse)
def bhava_chalit_chart(request: KpChartRequest) -> BhavaChalitChartResponse:
    try:
        return calculate_bhava_chalit_chart_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/kp/house-significators", response_model=HouseSignificatorsChartResponse)
def house_significators(request: KpChartRequest) -> HouseSignificatorsChartResponse:
    try:
        return calculate_house_significators_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/kp/ruling-planets-at-time", response_model=RulingPlanetsAtTimeResponse)
def ruling_planets_at_time(request: RulingPlanetsAtTimeRequest) -> RulingPlanetsAtTimeResponse:
    try:
        return calculate_ruling_planets_at_time_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/kp/instant-prashna", response_model=InstantPrashnaResponse)
def instant_prashna(request: InstantPrashnaRequest) -> InstantPrashnaResponse:
    try:
        return calculate_instant_prashna_response(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/today-prediction-kp", response_model=TodayPredictionResponse)
def today_prediction(request: TodayPredictionRequest) -> TodayPredictionResponse:
    try:
        return calculate_today_prediction_response(request)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/house-prediction", response_model=HousePredictionResponse)
def house_prediction(request: HousePredictionRequest) -> HousePredictionResponse:
    try:
        return calculate_house_prediction_response(request)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post(
    "/api/ai/prashna-ruling-planets-interpretation",
    response_model=PrashnaRulingPlanetInterpretationResponse,
)
def prashna_ruling_planets_interpretation(
    request: PrashnaRulingPlanetInterpretationRequest,
) -> PrashnaRulingPlanetInterpretationResponse:
    try:
        return calculate_prashna_ruling_planet_interpretation_response(request)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/birth-overview", response_model=BirthOverviewResponse)
def birth_overview(request: BirthOverviewRequest) -> BirthOverviewResponse:
    try:
        return calculate_birth_overview_response(request)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/ai/birth-predictions", response_model=BirthPredictionResponse)
def birth_predictions(request: BirthPredictionRequest) -> BirthPredictionResponse:
    try:
        return calculate_birth_prediction_response(request)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
