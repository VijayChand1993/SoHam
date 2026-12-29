import json
from typing import Any


def _build_birth_prediction_request(
    vj_chart_payload: dict[str, Any],
    selected_life_area: str | None = None,
):
    from app.models import BirthPredictionRequest, KpChartRequest
    from app.services.kp_calculator import (
        calculate_bhava_chalit_chart_response,
        calculate_chart_response,
        calculate_d1_chart_response,
        calculate_house_significators_response,
    )

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    return BirthPredictionRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
        kp_chart=calculate_chart_response(chart_request),
        d1_chart=calculate_d1_chart_response(chart_request),
        bhava_chalit_chart=calculate_bhava_chalit_chart_response(chart_request),
        house_significators=calculate_house_significators_response(chart_request),
        selected_life_area=selected_life_area,
    )


def _life_area_prediction(
    life_area_id: str,
    title: str,
    score: int,
    status: str,
    relevant_houses: list[int],
) -> dict[str, Any]:
    return {
        "id": life_area_id,
        "title": title,
        "summary": f"{title} summary.",
        "prediction": f"{title} detailed prediction.",
        "score": score,
        "status": status,
        "supporting_factors": ["A supportive chart factor."],
        "challenging_factors": ["A qualifying chart factor."],
        "relevant_houses": relevant_houses,
        "relevant_planets": ["Mercury", "Saturn"],
        "technical_reasoning": ["A KP technical reasoning point."],
        "timing_notes": ["Use the current dasha for timing."],
        "limitations": ["This is interpretive guidance."],
    }


def _birth_prediction_payload() -> dict[str, Any]:
    return {
        "overview": {
            "title": "Birth Chart Predictions",
            "summary": "The chart shows steady growth with areas needing discipline.",
        },
        "life_area_predictions": [
            _life_area_prediction("career", "Career & Work", 78, "supportive", [10]),
            _life_area_prediction(
                "marriage", "Marriage & Relationships", 62, "mixed", [7]
            ),
            _life_area_prediction(
                "wealth", "Wealth & Finances", 82, "supportive", [2, 11]
            ),
            _life_area_prediction("home", "Home & Property", 65, "mixed", [4]),
            _life_area_prediction(
                "children", "Children & Education", 75, "supportive", [5]
            ),
            _life_area_prediction(
                "health", "Health & Wellbeing", 55, "attention", [1, 6]
            ),
        ],
    }


def test_birth_prediction_prompt_uses_natal_compact_context_and_selected_focus(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.models import BirthDateTimeRequest
    from app.services.birth_predictions import build_birth_prediction_prompt

    request = _build_birth_prediction_request(vj_chart_payload, "career")
    prompt = build_birth_prediction_prompt(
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

    assert "detailed natal birth-chart predictions" in prompt
    assert "Do not use Prashna" in prompt
    assert "Do not answer a single question" in prompt
    assert "career. Still return all six life areas" in prompt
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


def test_birth_prediction_prompt_handles_no_selected_focus(
    vj_chart_payload: dict[str, Any],
) -> None:
    from app.services.birth_predictions import build_birth_prediction_prompt

    request = _build_birth_prediction_request(vj_chart_payload)
    prompt = build_birth_prediction_prompt(request)

    assert "None selected. Generate all six life areas" in prompt


def test_parse_birth_prediction_json_adds_metadata() -> None:
    from app.services.birth_predictions import parse_birth_prediction_json

    response = parse_birth_prediction_json(
        json.dumps(_birth_prediction_payload()),
        "mock-model",
    )

    assert response.overview.title == "Birth Chart Predictions"
    assert len(response.life_area_predictions) == 6
    assert response.life_area_predictions[0].id == "career"
    assert response.life_area_predictions[0].supporting_factors
    assert response.metadata.model == "mock-model"
    assert response.metadata.generated_at


def test_parse_birth_prediction_json_accepts_markdown_fenced_json() -> None:
    from app.services.birth_predictions import parse_birth_prediction_json

    response = parse_birth_prediction_json(
        "```json\n" + json.dumps(_birth_prediction_payload()) + "\n```",
        "mock-model",
    )

    assert response.life_area_predictions[-1].id == "health"


def test_parse_birth_prediction_json_rejects_invalid_json() -> None:
    from app.services.birth_predictions import parse_birth_prediction_json

    try:
        parse_birth_prediction_json("not-json", "mock-model")
    except RuntimeError as exc:
        assert "invalid JSON" in str(exc)
    else:
        raise AssertionError("Invalid birth prediction JSON should fail")


def test_birth_prediction_missing_api_key_fails(
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.services.birth_predictions import calculate_birth_prediction_response

    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    try:
        calculate_birth_prediction_response(
            _build_birth_prediction_request(vj_chart_payload)
        )
    except RuntimeError as exc:
        assert "OPENAI_API_KEY" in str(exc)
    else:
        raise AssertionError("Missing OPENAI_API_KEY should fail")


def test_calculate_birth_prediction_response_calls_openai(
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.services.birth_predictions import calculate_birth_prediction_response

    captured: dict[str, Any] = {}

    class FakeResponses:
        def create(self, **kwargs: Any) -> Any:
            captured.update(kwargs)
            return type(
                "FakeResponse",
                (),
                {"output_text": json.dumps(_birth_prediction_payload())},
            )()

    class FakeOpenAI:
        def __init__(self, api_key: str) -> None:
            captured["api_key"] = api_key
            self.responses = FakeResponses()

    monkeypatch.setenv("OPENAI_API_KEY", "test-key")
    monkeypatch.setenv("OPENAI_MODEL", "mock-model")
    monkeypatch.setattr("app.services.birth_predictions.OpenAI", FakeOpenAI)

    response = calculate_birth_prediction_response(
        _build_birth_prediction_request(vj_chart_payload, "wealth")
    )

    assert captured["api_key"] == "test-key"
    assert captured["model"] == "mock-model"
    assert captured["temperature"] == 0.3
    assert "detailed natal birth-chart predictions" in captured["input"]
    assert "wealth. Still return all six life areas" in captured["input"]
    assert response.metadata.model == "mock-model"
