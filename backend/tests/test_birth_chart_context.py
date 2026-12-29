from typing import Any


def _build_birth_context_request(vj_chart_payload: dict[str, Any]):
    from app.models import BirthChartContextRequest, KpChartRequest
    from app.services.kp_calculator import (
        calculate_bhava_chalit_chart_response,
        calculate_chart_response,
        calculate_d1_chart_response,
        calculate_house_significators_response,
    )

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    return BirthChartContextRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
        kp_chart=calculate_chart_response(chart_request),
        d1_chart=calculate_d1_chart_response(chart_request),
        bhava_chalit_chart=calculate_bhava_chalit_chart_response(chart_request),
        house_significators=calculate_house_significators_response(chart_request),
    )


def test_birth_chart_ai_context_returns_compact_ai_payload(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import BirthDateTimeRequest
    from app.services.birth_chart_context import build_birth_chart_ai_context

    request = _build_birth_context_request(vj_chart_payload)

    context = build_birth_chart_ai_context(
        request,
        as_of=BirthDateTimeRequest(
            year=2026,
            month=12,
            day=28,
            hour=12,
            minute=0,
            second=0,
        ),
    )

    assert set(context) == {
        "birth_datetime",
        "location",
        "settings",
        "kp_cusps",
        "kp_planets",
        "bhava_planet_positions",
        "house_significators",
        "dasha",
    }
    assert "kp_chart" not in context
    assert "d1_chart" not in context
    assert "bhava_chalit_chart" not in context

    assert len(context["kp_cusps"]) == 12
    assert set(context["kp_cusps"][0]) == {"house", "sign", "RL", "STL", "SL"}
    assert context["kp_cusps"][0]["house"] == 1

    assert len(context["kp_planets"]) > 0
    assert set(context["kp_planets"][0]) == {"planet", "sign", "RL", "STL", "SL"}

    assert len(context["bhava_planet_positions"]) > 0
    assert set(context["bhava_planet_positions"][0]) == {
        "planet",
        "short_name",
        "bhava_house",
        "sign",
        "degree",
        "state_flags",
    }

    assert len(context["house_significators"]) == 12
    assert context["house_significators"][0]["house_number"] == 1
    assert "levels" in context["house_significators"][0]

    assert context["dasha"]["mahadasha"] == "Rahu"
    assert context["dasha"]["antardasha"] == "Sun"


def test_birth_chart_ai_context_tolerates_missing_chart_bundles(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import BirthChartContextRequest, KpChartRequest
    from app.services.birth_chart_context import build_birth_chart_ai_context

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    request = BirthChartContextRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
    )

    context = build_birth_chart_ai_context(request, include_dasha=False)

    assert context["kp_cusps"] == []
    assert context["kp_planets"] == []
    assert context["bhava_planet_positions"] == []
    assert context["house_significators"] == []
    assert context["dasha"] is None


def test_birth_chart_ai_context_prompt_formatter_outputs_json(
    vj_chart_payload: dict[str, Any],
) -> None:
    import json

    from app.services.birth_chart_context import (
        build_birth_chart_ai_context,
        format_birth_chart_ai_context_for_prompt,
    )

    request = _build_birth_context_request(vj_chart_payload)
    context = build_birth_chart_ai_context(request, include_dasha=False)

    formatted = format_birth_chart_ai_context_for_prompt(context)

    assert json.loads(formatted) == context
    assert '"kp_cusps"' in formatted
    assert '"kp_chart"' not in formatted
