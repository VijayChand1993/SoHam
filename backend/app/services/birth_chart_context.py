import json
from typing import Any

from app.models import (
    BhavaChalitChartResponse,
    BirthChartContextRequest,
    BirthDateTimeRequest,
    BirthDashaPeriodResponse,
    HouseSignificatorsChartResponse,
    KpChartResponse,
)
from app.services.dasha_calculator import calculate_current_vimshottari_dasha


def build_compact_kp_cusp_rows(
    chart: KpChartResponse | None,
) -> list[dict[str, Any]]:
    if chart is None:
        return []

    return [
        {
            "house": index,
            "sign": cusp.sign,
            "RL": cusp.kp.rasi_lord,
            "STL": cusp.kp.star_lord,
            "SL": cusp.kp.sub_lord,
        }
        for index, cusp in enumerate(chart.cusps, start=1)
    ]


def build_compact_kp_planet_rows(
    chart: KpChartResponse | None,
) -> list[dict[str, str]]:
    if chart is None:
        return []

    return [
        {
            "planet": planet.label,
            "sign": planet.sign,
            "RL": planet.kp.rasi_lord,
            "STL": planet.kp.star_lord,
            "SL": planet.kp.sub_lord,
        }
        for planet in chart.planets
    ]


def build_compact_bhava_planet_positions(
    chart: BhavaChalitChartResponse | None,
) -> list[dict[str, Any]]:
    if chart is None:
        return []

    return [
        {
            "planet": planet.name,
            "short_name": planet.short_name,
            "bhava_house": planet.bhava_house_number,
            "sign": planet.rashi_sign,
            "degree": planet.degree,
            "state_flags": planet.state_flags.model_dump(mode="json"),
        }
        for house in chart.houses
        for planet in house.planets
    ]


def build_compact_house_significators(
    house_significators: HouseSignificatorsChartResponse | None,
) -> list[dict[str, Any]]:
    if house_significators is None:
        return []

    return [
        house.model_dump(mode="json")
        for house in house_significators.houses
    ]


def build_compact_dasha_context(
    request: BirthChartContextRequest,
    *,
    as_of: BirthDateTimeRequest | None = None,
) -> BirthDashaPeriodResponse:
    return calculate_current_vimshottari_dasha(
        birth_datetime=request.birth_datetime,
        location=request.location,
        settings=request.settings,
        as_of=as_of,
    )


def build_birth_chart_ai_context(
    request: BirthChartContextRequest,
    *,
    as_of: BirthDateTimeRequest | None = None,
    include_dasha: bool = True,
) -> dict[str, Any]:
    dasha = (
        build_compact_dasha_context(request, as_of=as_of).model_dump(mode="json")
        if include_dasha
        else None
    )

    return {
        "birth_datetime": request.birth_datetime.model_dump(mode="json"),
        "location": request.location.model_dump(mode="json"),
        "settings": request.settings.model_dump(mode="json"),
        "kp_cusps": build_compact_kp_cusp_rows(request.kp_chart),
        "kp_planets": build_compact_kp_planet_rows(request.kp_chart),
        "bhava_planet_positions": build_compact_bhava_planet_positions(
            request.bhava_chalit_chart
        ),
        "house_significators": build_compact_house_significators(
            request.house_significators
        ),
        "dasha": dasha,
    }


def format_birth_chart_ai_context_for_prompt(context: dict[str, Any]) -> str:
    return json.dumps(context, indent=2, ensure_ascii=False)
