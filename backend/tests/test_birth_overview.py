import json
from typing import Any


def _build_birth_overview_request(vj_chart_payload: dict[str, Any]):
    from app.models import BirthOverviewRequest, KpChartRequest
    from app.services.kp_calculator import (
        calculate_bhava_chalit_chart_response,
        calculate_chart_response,
        calculate_d1_chart_response,
        calculate_house_significators_response,
    )

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    return BirthOverviewRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
        kp_chart=calculate_chart_response(chart_request),
        d1_chart=calculate_d1_chart_response(chart_request),
        bhava_chalit_chart=calculate_bhava_chalit_chart_response(chart_request),
        house_significators=calculate_house_significators_response(chart_request),
    )


def _birth_overview_payload() -> dict[str, Any]:
    return {
        "chart_at_glance": {
            "title": "A disciplined and analytical chart pattern",
            "summary": "The chart emphasizes learning, responsibility, and gradual progress.",
            "highlights": [
                {
                    "label": "Key Strength",
                    "value": "Communication",
                    "basis": ["Mercury has meaningful supporting links."],
                },
                {
                    "label": "Opportunity",
                    "value": "Career growth",
                    "basis": ["Career houses show constructive activation."],
                },
                {
                    "label": "Attention",
                    "value": "Relationships",
                    "basis": ["Relationship factors need patience."],
                },
            ],
        },
        "life_area_outlook": [
            {
                "id": "career",
                "title": "Career & Work",
                "score": 78,
                "status": "supportive",
                "summary": "Growth through sustained effort.",
                "key_factors": ["10th house has supportive significators."],
            },
            {
                "id": "marriage",
                "title": "Marriage & Relationships",
                "score": 62,
                "status": "mixed",
                "summary": "Patience and understanding are important.",
                "key_factors": ["7th house has mixed influences."],
            },
            {
                "id": "wealth",
                "title": "Wealth & Finances",
                "score": 82,
                "status": "supportive",
                "summary": "Potential for gradual financial growth.",
                "key_factors": ["2nd and 11th houses receive support."],
            },
            {
                "id": "home",
                "title": "Home & Property",
                "score": 65,
                "status": "mixed",
                "summary": "Some planning and patience may be needed.",
                "key_factors": ["4th house factors are moderate."],
            },
            {
                "id": "children",
                "title": "Children & Education",
                "score": 75,
                "status": "supportive",
                "summary": "Positive indications for learning and development.",
                "key_factors": ["5th house receives support."],
            },
            {
                "id": "health",
                "title": "Health & Wellbeing",
                "score": 55,
                "status": "attention",
                "summary": "Maintain healthy routines.",
                "key_factors": ["6th house needs attention."],
            },
        ],
        "planetary_period": {
            "mahadasha": "Rahu",
            "antardasha": "Sun",
            "pratyantardasha": "Rahu",
            "summary": "This period emphasizes restructuring priorities.",
            "start_date": "2026-10-05T07:39:54",
            "end_date": "2027-08-29T15:34:16",
        },
        "today_guidance": {
            "date_label": "28 Dec 2026",
            "title": "Focus on important professional priorities.",
            "summary": "Use the day for communication and planning.",
            "basis_label": "Based on today's ruling planets",
        },
    }


def test_birth_overview_prompt_uses_natal_compact_context(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import BirthDateTimeRequest
    from app.services.birth_overview import build_birth_overview_prompt

    request = _build_birth_overview_request(vj_chart_payload)
    prompt = build_birth_overview_prompt(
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

    assert "natal birth-chart overview" in prompt
    assert "Do not use Prashna" in prompt
    assert "Do not answer a single question" in prompt
    assert "Birth chart AI context JSON" in prompt
    assert '"kp_cusps"' in prompt
    assert '"house": 1' in prompt
    assert '"RL":' in prompt
    assert '"STL":' in prompt
    assert '"SL":' in prompt
    assert '"kp_planets"' in prompt
    assert '"bhava_planet_positions"' in prompt
    assert '"bhava_house":' in prompt
    assert '"house_significators"' in prompt
    assert '"house_number": 1' in prompt
    assert '"dasha"' in prompt
    assert '"mahadasha": "Rahu"' in prompt
    assert '"antardasha": "Sun"' in prompt
    assert '"kp_chart"' not in prompt
    assert '"d1_chart"' not in prompt
    assert '"bhava_chalit_chart"' not in prompt
    assert "Instant Prashna" not in prompt
    assert "Prashna reading" not in prompt
    assert "User question:" not in prompt


def test_parse_birth_overview_json_adds_metadata() -> None:
    from app.services.birth_overview import parse_birth_overview_json

    response = parse_birth_overview_json(
        json.dumps(_birth_overview_payload()),
        "mock-model",
    )

    assert response.chart_at_glance.title == "A disciplined and analytical chart pattern"
    assert len(response.life_area_outlook) == 6
    assert response.life_area_outlook[0].id == "career"
    assert response.planetary_period.mahadasha == "Rahu"
    assert response.metadata.model == "mock-model"
    assert response.metadata.generated_at


def test_parse_birth_overview_json_accepts_markdown_fenced_json() -> None:
    from app.services.birth_overview import parse_birth_overview_json

    response = parse_birth_overview_json(
        "```json\n" + json.dumps(_birth_overview_payload()) + "\n```",
        "mock-model",
    )

    assert response.today_guidance.title == "Focus on important professional priorities."


def test_parse_birth_overview_json_rejects_invalid_json() -> None:
    from app.services.birth_overview import parse_birth_overview_json

    try:
        parse_birth_overview_json("not-json", "mock-model")
    except RuntimeError as exc:
        assert "invalid JSON" in str(exc)
    else:
        raise AssertionError("Invalid birth overview JSON should fail")


def test_birth_overview_missing_api_key_fails(
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.services.birth_overview import calculate_birth_overview_response

    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    try:
        calculate_birth_overview_response(_build_birth_overview_request(vj_chart_payload))
    except RuntimeError as exc:
        assert "OPENAI_API_KEY" in str(exc)
    else:
        raise AssertionError("Missing OPENAI_API_KEY should fail")


def test_calculate_birth_overview_response_calls_openai(
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.services.ai_config import BIRTH_OVERVIEW_TEMPERATURE
    from app.services.birth_overview import calculate_birth_overview_response

    captured: dict[str, Any] = {}

    class FakeResponses:
        def create(self, **kwargs: Any) -> Any:
            captured.update(kwargs)
            return type(
                "FakeResponse",
                (),
                {"output_text": json.dumps(_birth_overview_payload())},
            )()

    class FakeOpenAI:
        def __init__(self, api_key: str) -> None:
            captured["api_key"] = api_key
            self.responses = FakeResponses()

    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.setenv("OPENAI_MODEL", "mock-model")
    monkeypatch.setattr("app.services.birth_overview.OpenAI", FakeOpenAI)

    response = calculate_birth_overview_response(
        _build_birth_overview_request(vj_chart_payload)
    )

    assert captured["api_key"] == "test-key"
    assert captured["model"] == "mock-model"
    assert captured["temperature"] == BIRTH_OVERVIEW_TEMPERATURE
    assert "natal birth-chart overview" in captured["input"]
    assert response.metadata.model == "mock-model"
