from collections.abc import Callable
from typing import Any

from fastapi.testclient import TestClient


def assert_request_echo(data: dict[str, Any], payload: dict[str, Any]) -> None:
    assert data["name"] == payload["name"]
    assert data["birth_datetime"] == payload["birth_datetime"]
    assert data["location"] == payload["location"]
    assert data["settings"] == payload["settings"]


def assert_kp_position_row(row: dict[str, Any]) -> None:
    assert set(row) == {"label", "sign", "sign_index", "dms", "absolute_longitude", "kp"}
    assert isinstance(row["label"], str)
    assert isinstance(row["sign"], str)
    assert isinstance(row["sign_index"], int)
    assert isinstance(row["dms"], str)
    assert isinstance(row["absolute_longitude"], float)

    kp = row["kp"]
    assert set(kp) == {
        "deha_lord",
        "kp_number",
        "praana_lord",
        "rasi_lord",
        "sookshma_lord",
        "star_lord",
        "sub_lord",
        "sub_sub_lord",
    }
    assert isinstance(kp["kp_number"], int)
    assert all(isinstance(kp[key], str) for key in kp if key != "kp_number")


def assert_chart_planet(row: dict[str, Any]) -> None:
    assert set(row) == {
        "name",
        "short_name",
        "sign",
        "sign_index",
        "sign_number",
        "degree",
        "degree_decimal",
        "absolute_longitude",
        "state_flags",
    }
    assert isinstance(row["name"], str)
    assert isinstance(row["short_name"], str)
    assert isinstance(row["sign"], str)
    assert isinstance(row["sign_index"], int)
    assert isinstance(row["sign_number"], int)
    assert isinstance(row["degree"], str)
    assert isinstance(row["degree_decimal"], float)
    assert isinstance(row["absolute_longitude"], float)
    assert set(row["state_flags"]) == {
        "retrograde",
        "combust",
        "exalted",
        "debilitated",
    }


def test_health(client: Any) -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_kp_chart_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    data = post_json("/api/kp-details", vj_chart_payload)

    assert_request_echo(data, vj_chart_payload)
    assert len(data["cusps"]) == 12
    assert len(data["planets"]) >= 10
    assert all(item["label"] == f"House-{index}" for index, item in enumerate(data["cusps"], start=1))
    assert all(item["label"] for item in data["planets"])
    assert_kp_position_row(data["cusps"][0])
    assert_kp_position_row(data["planets"][0])

    ruling_planets = data["direct_ruling_planets"]
    assert set(ruling_planets) == {"items", "unique_planets"}
    assert len(ruling_planets["items"]) > 0
    assert len(ruling_planets["unique_planets"]) > 0


def test_ruling_planets_at_time_contract(vj_chart_payload: dict[str, Any]) -> None:
    from app.models import (
        RulingPlanetsAtTimeRequest,
        RulingPlanetsAtTimeResponse,
    )
    from app.services.kp_calculator import calculate_ruling_planets_at_time_response

    request = RulingPlanetsAtTimeRequest.model_validate(
        {
            "calculated_datetime": {
                "year": 2026,
                "month": 12,
                "day": 24,
                "hour": 20,
                "minute": 30,
                "second": 0,
            },
            "location": {
                "name": "Bengaluru",
                "latitude": 12.9716,
                "longitude": 77.5946,
                "timezone": 5.5,
                "elevation": 0,
            },
            "settings": vj_chart_payload["settings"],
        }
    )
    response = calculate_ruling_planets_at_time_response(request)

    assert isinstance(response, RulingPlanetsAtTimeResponse)
    assert response.calculated_datetime == request.calculated_datetime
    assert response.location == request.location
    assert response.settings == request.settings
    assert len(response.direct_ruling_planets.items) > 0
    assert len(response.direct_ruling_planets.unique_planets) > 0


def test_ruling_planets_at_time_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    payload = {
        "calculated_datetime": {
            "year": 2026,
            "month": 12,
            "day": 24,
            "hour": 20,
            "minute": 30,
            "second": 0,
        },
        "location": {
            "name": "Bengaluru",
            "latitude": 12.9716,
            "longitude": 77.5946,
            "timezone": 5.5,
            "elevation": 0,
        },
        "settings": vj_chart_payload["settings"],
    }

    data = post_json("/api/kp/ruling-planets-at-time", payload)

    assert data["calculated_datetime"] == payload["calculated_datetime"]
    assert data["location"] == payload["location"]
    assert data["settings"] == payload["settings"]
    assert set(data["direct_ruling_planets"]) == {"items", "unique_planets"}
    assert len(data["direct_ruling_planets"]["items"]) > 0
    assert len(data["direct_ruling_planets"]["unique_planets"]) > 0
    assert data["calculated_datetime"] != vj_chart_payload["birth_datetime"]
    assert data["location"] != vj_chart_payload["location"]


def test_ruling_planets_at_time_rejects_invalid_location(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
) -> None:
    response = client.post(
        "/api/kp/ruling-planets-at-time",
        json={
            "calculated_datetime": {
                "year": 2026,
                "month": 12,
                "day": 24,
                "hour": 20,
                "minute": 30,
                "second": 0,
            },
            "location": {
                "name": "Invalid latitude",
                "latitude": 120,
                "longitude": 77.5946,
                "timezone": 5.5,
                "elevation": 0,
            },
            "settings": vj_chart_payload["settings"],
        },
    )

    assert response.status_code == 422


def test_d1_chart_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    data = post_json("/api/chart/d-1", vj_chart_payload)

    assert_request_echo(data, vj_chart_payload)
    assert data["chart"] == "D-1"
    assert data["chart_style"] == "north_indian"
    assert set(data["ascendant"]) == {
        "sign",
        "sign_index",
        "sign_number",
        "degree",
        "degree_decimal",
        "absolute_longitude",
    }
    assert len(data["houses"]) == 12
    assert all(house["house_number"] == index for index, house in enumerate(data["houses"], start=1))
    assert all("planets" in house for house in data["houses"])


def test_transit_chart_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    data = post_json("/api/chart/transit", vj_chart_payload)

    assert_request_echo(data, vj_chart_payload)
    assert data["chart"] == "Transit"
    assert data["chart_style"] == "north_indian"
    assert len(data["houses"]) == 12


def test_bhava_chalit_chart_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    data = post_json("/api/chart/bhava-chalit", vj_chart_payload)

    assert_request_echo(data, vj_chart_payload)
    assert data["chart"] == "Bhava Chalit"
    assert data["chart_style"] == "north_indian"
    assert len(data["houses"]) == 12
    assert all(house["house_number"] == index for index, house in enumerate(data["houses"], start=1))
    assert all(set(house) == {"house_number", "display_number", "start", "cusp", "end", "planets"} for house in data["houses"])


def test_house_significators_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    vj_chart_payload: dict[str, Any],
) -> None:
    data = post_json("/api/kp/house-significators", vj_chart_payload)

    assert_request_echo(data, vj_chart_payload)
    assert len(data["houses"]) == 12
    for index, house in enumerate(data["houses"], start=1):
        assert house["house_number"] == index
        assert isinstance(house["source_sub_lord"], str)
        assert isinstance(house["source_sub_lord_short_name"], str)
        assert len(house["levels"]) > 0


def test_birth_overview_contract(vj_chart_payload: dict[str, Any]) -> None:
    from app.models import (
        BirthOverviewRequest,
        BirthOverviewResponse,
        KpChartRequest,
    )
    from app.services.kp_calculator import (
        calculate_bhava_chalit_chart_response,
        calculate_chart_response,
        calculate_d1_chart_response,
        calculate_house_significators_response,
    )

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    request = BirthOverviewRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
        kp_chart=calculate_chart_response(chart_request),
        d1_chart=calculate_d1_chart_response(chart_request),
        bhava_chalit_chart=calculate_bhava_chalit_chart_response(chart_request),
        house_significators=calculate_house_significators_response(chart_request),
    )
    response = BirthOverviewResponse.model_validate(
        {
            "chart_at_glance": {
                "title": "A thoughtful and disciplined chart pattern",
                "summary": "Mocked overview summary.",
                "highlights": [
                    {
                        "label": "Key Strength",
                        "value": "Communication",
                        "basis": ["Mercury is prominent."],
                    }
                ],
            },
            "life_area_outlook": [
                {
                    "id": "career",
                    "title": "Career & Work",
                    "score": 78,
                    "status": "supportive",
                    "summary": "Mocked career summary.",
                    "key_factors": ["10th house receives support."],
                }
            ],
            "planetary_period": {
                "mahadasha": "Ketu",
                "antardasha": "Saturn",
                "pratyantardasha": None,
                "summary": "Mocked dasha summary.",
                "start_date": "2026-01-01",
                "end_date": "2027-01-01",
            },
            "today_guidance": {
                "date_label": "24 Dec 2026",
                "title": "Focus on priorities.",
                "summary": "Mocked daily guidance.",
                "basis_label": "Based on today's ruling planets",
            },
            "metadata": {
                "model": "mock-model",
                "generated_at": "2026-12-28T00:00:00Z",
            },
        }
    )

    assert request.birth_datetime == chart_request.birth_datetime
    assert request.kp_chart is not None
    assert request.d1_chart is not None
    assert request.bhava_chalit_chart is not None
    assert request.house_significators is not None
    assert response.life_area_outlook[0].id == "career"
    assert response.life_area_outlook[0].score == 78
    assert response.planetary_period.mahadasha == "Ketu"


def test_birth_predictions_contract(vj_chart_payload: dict[str, Any]) -> None:
    from app.models import (
        BirthPredictionRequest,
        BirthPredictionResponse,
        KpChartRequest,
    )
    from app.services.kp_calculator import calculate_chart_response

    chart_request = KpChartRequest.model_validate(vj_chart_payload)
    request = BirthPredictionRequest(
        birth_datetime=chart_request.birth_datetime,
        location=chart_request.location,
        settings=chart_request.settings,
        kp_chart=calculate_chart_response(chart_request),
        selected_life_area="career",
    )
    response = BirthPredictionResponse.model_validate(
        {
            "overview": {
                "title": "Birth Chart Predictions",
                "summary": "Mocked predictions summary.",
            },
            "life_area_predictions": [
                {
                    "id": "career",
                    "title": "Career & Work",
                    "summary": "Mocked career prediction summary.",
                    "prediction": "Mocked detailed career prediction.",
                    "score": 78,
                    "status": "supportive",
                    "supporting_factors": ["Strong 10th house connection."],
                    "challenging_factors": ["Saturn may delay outcomes."],
                    "relevant_houses": [2, 6, 10, 11],
                    "relevant_planets": ["Saturn", "Mercury"],
                    "technical_reasoning": ["Mocked KP reasoning."],
                    "timing_notes": ["Watch the current antardasha."],
                    "limitations": ["Requires full dasha timing later."],
                }
            ],
            "metadata": {
                "model": "mock-model",
                "generated_at": "2026-12-28T00:00:00Z",
            },
        }
    )

    assert request.selected_life_area == "career"
    assert request.kp_chart is not None
    assert response.life_area_predictions[0].id == "career"
    assert response.life_area_predictions[0].relevant_houses == [2, 6, 10, 11]
    assert response.metadata.model == "mock-model"


def test_birth_life_area_prediction_validates_house_numbers() -> None:
    from pydantic import ValidationError

    from app.models import BirthLifeAreaPredictionResponse

    try:
        BirthLifeAreaPredictionResponse.model_validate(
            {
                "id": "career",
                "title": "Career & Work",
                "summary": "Mocked summary.",
                "prediction": "Mocked prediction.",
                "score": 78,
                "status": "supportive",
                "relevant_houses": [10, 13],
            }
        )
    except ValidationError as exc:
        assert "relevant_houses" in str(exc)
    else:
        raise AssertionError("Invalid relevant_houses should fail validation")


def mocked_birth_overview_response():
    from app.models import BirthOverviewResponse

    return BirthOverviewResponse.model_validate(
        {
            "chart_at_glance": {
                "title": "A thoughtful and disciplined chart pattern",
                "summary": "Mocked overview summary.",
                "highlights": [
                    {
                        "label": "Key Strength",
                        "value": "Communication",
                        "basis": ["Mercury is prominent."],
                    }
                ],
            },
            "life_area_outlook": [
                {
                    "id": "career",
                    "title": "Career & Work",
                    "score": 78,
                    "status": "supportive",
                    "summary": "Mocked career summary.",
                    "key_factors": ["10th house receives support."],
                }
            ],
            "planetary_period": {
                "mahadasha": "Ketu",
                "antardasha": "Saturn",
                "pratyantardasha": None,
                "summary": "Mocked dasha summary.",
                "start_date": "2026-01-01",
                "end_date": "2027-01-01",
            },
            "today_guidance": {
                "date_label": "24 Dec 2026",
                "title": "Focus on priorities.",
                "summary": "Mocked daily guidance.",
                "basis_label": "Based on today's ruling planets",
            },
            "metadata": {
                "model": "mock-model",
                "generated_at": "2026-12-28T00:00:00Z",
            },
        }
    )


def mocked_birth_prediction_response():
    from app.models import BirthPredictionResponse

    return BirthPredictionResponse.model_validate(
        {
            "overview": {
                "title": "Birth Chart Predictions",
                "summary": "Mocked predictions summary.",
            },
            "life_area_predictions": [
                {
                    "id": "career",
                    "title": "Career & Work",
                    "summary": "Mocked career prediction summary.",
                    "prediction": "Mocked detailed career prediction.",
                    "score": 78,
                    "status": "supportive",
                    "supporting_factors": ["Strong 10th house connection."],
                    "challenging_factors": ["Saturn may delay outcomes."],
                    "relevant_houses": [2, 6, 10, 11],
                    "relevant_planets": ["Saturn", "Mercury"],
                    "technical_reasoning": ["Mocked KP reasoning."],
                    "timing_notes": ["Watch the current antardasha."],
                    "limitations": ["Requires full dasha timing later."],
                }
            ],
            "metadata": {
                "model": "mock-model",
                "generated_at": "2026-12-28T00:00:00Z",
            },
        }
    )


def test_birth_overview_endpoint_shape(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    monkeypatch.setattr(
        "app.main.calculate_birth_overview_response",
        lambda _: mocked_birth_overview_response(),
    )

    response = client.post("/api/ai/birth-overview", json=vj_chart_payload)

    assert response.status_code == 200
    data = response.json()
    assert data["chart_at_glance"]["title"] == "A thoughtful and disciplined chart pattern"
    assert data["life_area_outlook"][0]["id"] == "career"
    assert data["planetary_period"]["mahadasha"] == "Ketu"
    assert data["metadata"]["model"] == "mock-model"


def test_birth_overview_runtime_error_returns_503(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    def fail(_: Any) -> None:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    monkeypatch.setattr("app.main.calculate_birth_overview_response", fail)

    response = client.post("/api/ai/birth-overview", json=vj_chart_payload)

    assert response.status_code == 503
    assert "OPENAI_API_KEY" in response.json()["detail"]


def test_birth_overview_unexpected_error_returns_500(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    def fail(_: Any) -> None:
        raise ValueError("unexpected overview failure")

    monkeypatch.setattr("app.main.calculate_birth_overview_response", fail)

    response = client.post("/api/ai/birth-overview", json=vj_chart_payload)

    assert response.status_code == 500
    assert "unexpected overview failure" in response.json()["detail"]


def test_birth_predictions_endpoint_shape(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    monkeypatch.setattr(
        "app.main.calculate_birth_prediction_response",
        lambda _: mocked_birth_prediction_response(),
    )

    response = client.post(
        "/api/ai/birth-predictions",
        json={**vj_chart_payload, "selected_life_area": "career"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["overview"]["title"] == "Birth Chart Predictions"
    assert data["life_area_predictions"][0]["id"] == "career"
    assert data["life_area_predictions"][0]["relevant_houses"] == [2, 6, 10, 11]
    assert data["metadata"]["model"] == "mock-model"


def test_birth_predictions_runtime_error_returns_503(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    def fail(_: Any) -> None:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    monkeypatch.setattr("app.main.calculate_birth_prediction_response", fail)

    response = client.post("/api/ai/birth-predictions", json=vj_chart_payload)

    assert response.status_code == 503
    assert "OPENAI_API_KEY" in response.json()["detail"]


def test_birth_predictions_unexpected_error_returns_500(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    def fail(_: Any) -> None:
        raise ValueError("unexpected prediction failure")

    monkeypatch.setattr("app.main.calculate_birth_prediction_response", fail)

    response = client.post("/api/ai/birth-predictions", json=vj_chart_payload)

    assert response.status_code == 500
    assert "unexpected prediction failure" in response.json()["detail"]


def test_birth_predictions_rejects_invalid_selected_life_area(
    client: TestClient,
    vj_chart_payload: dict[str, Any],
) -> None:
    response = client.post(
        "/api/ai/birth-predictions",
        json={**vj_chart_payload, "selected_life_area": "business"},
    )

    assert response.status_code == 422


def test_instant_prashna_shape(
    post_json: Callable[[str, dict[str, Any]], dict[str, Any]],
    instant_prashna_payload: dict[str, Any],
) -> None:
    data = post_json("/api/kp/instant-prashna", instant_prashna_payload)

    assert data["mode"] == "instant_prashna"
    assert data["question"] == instant_prashna_payload["question"]
    assert data["location"] == instant_prashna_payload["location"]
    assert data["settings"] == instant_prashna_payload["settings"]
    assert set(data["calculated_datetime"]) == {"year", "month", "day", "hour", "minute", "second"}
    assert len(data["kp_chart"]["cusps"]) == 12
    assert len(data["d1_chart"]["houses"]) == 12
    assert len(data["bhava_chalit_chart"]["houses"]) == 12
    assert len(data["house_significators"]["houses"]) == 12
    assert data["prashna_overview"] is None
    assert data["prashna_prediction"] is None


def test_instant_prashna_prediction_response_preserves_chart_bundle(
    instant_prashna_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.models import (
        InstantPrashnaRequest,
        PrashnaOverviewResponse,
        PrashnaPredictionResponse,
    )
    from app.services.kp_calculator import calculate_instant_prashna_response
    from app.services.prashna_predictions import PrashnaPredictionResult

    def mock_prediction(_: Any) -> PrashnaPredictionResult:
        return PrashnaPredictionResult(
            overview=PrashnaOverviewResponse(
                verdict_tone="favourable",
                verdict_label="Favourable indications",
                summary="Mocked Prashna overview.",
                expectations=["Mocked expectation"],
                general_guidance="Mocked guidance.",
                basis_label="Based on Ruling Planets",
            ),
            prediction=PrashnaPredictionResponse(
                title="Mocked Prashna Prediction",
                summary="Mocked prediction summary.",
                answer="Mocked direct answer.",
                supporting_factors=["Mocked support"],
                challenging_factors=["Mocked challenge"],
                detailed_reasoning=["Mocked detailed reasoning"],
                technical_reasoning=["Mocked technical reasoning"],
                limitations=["Mocked limitation"],
            ),
        )

    monkeypatch.setattr(
        "app.services.kp_calculator.calculate_prashna_prediction_response",
        mock_prediction,
    )

    response = calculate_instant_prashna_response(
        InstantPrashnaRequest.model_validate(
            {**instant_prashna_payload, "include_prediction": True}
        )
    )

    assert response.question == instant_prashna_payload["question"]
    assert response.prashna_overview is not None
    assert response.prashna_overview.verdict_label == "Favourable indications"
    assert response.prashna_prediction is not None
    assert response.prashna_prediction.answer == "Mocked direct answer."
    assert len(response.kp_chart.cusps) == 12
    assert len(response.bhava_chalit_chart.houses) == 12
    assert len(response.house_significators.houses) == 12


def test_instant_prashna_requires_question(
    client: TestClient,
    instant_prashna_payload: dict[str, Any],
) -> None:
    payload = dict(instant_prashna_payload)
    payload.pop("question")

    response = client.post("/api/kp/instant-prashna", json=payload)

    assert response.status_code == 422


def test_instant_prashna_prediction_missing_api_key_returns_503(
    client: TestClient,
    instant_prashna_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    payload = {**instant_prashna_payload, "include_prediction": True}

    response = client.post("/api/kp/instant-prashna", json=payload)

    assert response.status_code == 503
    assert "OPENAI_API_KEY" in response.json()["detail"]


def test_prashna_prediction_rejects_invalid_json() -> None:
    from app.services.prashna_predictions import parse_prashna_prediction_json

    try:
        parse_prashna_prediction_json("not-json", "mock-model", False)
    except RuntimeError as exc:
        assert "invalid JSON" in str(exc)
    else:
        raise AssertionError("Invalid Prashna JSON should raise RuntimeError")


def test_prashna_prediction_prompt_uses_compact_chart_facts(
    instant_prashna_payload: dict[str, Any],
) -> None:
    from app.models import InstantPrashnaRequest
    from app.services.kp_calculator import calculate_instant_prashna_response
    from app.services.prashna_predictions import (
        PrashnaPredictionContext,
        build_prashna_prediction_prompt,
    )

    response = calculate_instant_prashna_response(
        InstantPrashnaRequest.model_validate(
            {**instant_prashna_payload, "include_prediction": False}
        )
    )
    prompt = build_prashna_prediction_prompt(
        PrashnaPredictionContext(
            question=response.question,
            calculated_datetime=response.calculated_datetime,
            location=response.location,
            settings=response.settings,
            kp_chart=response.kp_chart,
            bhava_chalit_chart=response.bhava_chalit_chart,
            house_significators=response.house_significators,
        )
    )

    assert "Current chart facts:" in prompt
    assert "KP cusp table JSON:" in prompt
    assert '"house": 1' in prompt
    assert '"RL":' in prompt
    assert '"STL":' in prompt
    assert '"SL":' in prompt
    assert "KP planetary position table JSON:" in prompt
    assert '"planet": "Rahu' in prompt
    assert "Bhava Chalit planet placements JSON:" in prompt
    assert '"bhava_house":' in prompt
    assert "House significators JSON:" in prompt
    assert "Direct ruling planets JSON:" in prompt
    assert "Reference notes" not in prompt
    assert "Reference example text" not in prompt
    assert "KP chart:" not in prompt
    assert "Bhava Chalit chart:" not in prompt


def test_prashna_ruling_planet_interpretation_contract(
    instant_prashna_payload: dict[str, Any],
) -> None:
    from app.models import (
        InstantPrashnaRequest,
        PrashnaRulingPlanetInterpretationRequest,
        PrashnaRulingPlanetInterpretationResponse,
    )
    from app.services.kp_calculator import calculate_instant_prashna_response

    response = calculate_instant_prashna_response(
        InstantPrashnaRequest.model_validate(
            {**instant_prashna_payload, "include_prediction": False}
        )
    )
    request = PrashnaRulingPlanetInterpretationRequest.model_validate(
        {
            "question": response.question,
            "calculated_datetime": response.calculated_datetime.model_dump(),
            "location": response.location.model_dump(),
            "settings": response.settings.model_dump(),
            "ruling_planets": response.kp_chart.direct_ruling_planets.model_dump(),
            "kp_chart": response.kp_chart.model_dump(),
            "house_significators": response.house_significators.model_dump(),
        }
    )
    interpretation = PrashnaRulingPlanetInterpretationResponse(
        title="Ruling Planet Basis",
        summary="Mocked summary",
        question_connection=["Mocked connection"],
        supportive_indications=["Mocked support"],
        challenging_indications=["Mocked challenge"],
        weight="Moderate supporting evidence",
        limitations=["Mocked limitation"],
        model="mock-model",
    )

    assert request.question == instant_prashna_payload["question"]
    assert len(request.ruling_planets.items) > 0
    assert request.kp_chart is not None
    assert request.house_significators is not None
    assert interpretation.model_dump() == {
        "title": "Ruling Planet Basis",
        "summary": "Mocked summary",
        "question_connection": ["Mocked connection"],
        "supportive_indications": ["Mocked support"],
        "challenging_indications": ["Mocked challenge"],
        "weight": "Moderate supporting evidence",
        "limitations": ["Mocked limitation"],
        "model": "mock-model",
    }


def test_prashna_ruling_planet_interpretation_prompt_is_basis_only(
    instant_prashna_payload: dict[str, Any],
) -> None:
    from app.models import (
        InstantPrashnaRequest,
        PrashnaRulingPlanetInterpretationRequest,
    )
    from app.services.kp_calculator import calculate_instant_prashna_response
    from app.services.prashna_predictions import (
        build_prashna_ruling_planet_interpretation_prompt,
    )

    response = calculate_instant_prashna_response(
        InstantPrashnaRequest.model_validate(
            {**instant_prashna_payload, "include_prediction": False}
        )
    )
    request = PrashnaRulingPlanetInterpretationRequest.model_validate(
        {
            "question": response.question,
            "calculated_datetime": response.calculated_datetime.model_dump(),
            "location": response.location.model_dump(),
            "settings": response.settings.model_dump(),
            "ruling_planets": response.kp_chart.direct_ruling_planets.model_dump(),
            "kp_chart": response.kp_chart.model_dump(),
            "house_significators": response.house_significators.model_dump(),
        }
    )

    prompt = build_prashna_ruling_planet_interpretation_prompt(request)

    assert instant_prashna_payload["question"] in prompt
    assert "Direct ruling planets JSON:" in prompt
    assert "Optional KP cusp table JSON:" in prompt
    assert "Optional KP planetary position table JSON:" in prompt
    assert "Optional house significators JSON:" in prompt
    assert "supporting evidence" in prompt
    assert "Do not produce a final duplicate answer" in prompt
    assert "reference notes" not in prompt.lower()
    assert "Reference notes available to the backend" not in prompt
    assert "{reference_section}" not in prompt


def test_prashna_ruling_planet_interpretation_parse_injects_model() -> None:
    from app.services.prashna_predictions import (
        parse_prashna_ruling_planet_interpretation_json,
    )

    interpretation = parse_prashna_ruling_planet_interpretation_json(
        """
        {
          "title": "Ruling Planet Basis",
          "summary": "The ruling planets add context without replacing the answer.",
          "question_connection": ["Mercury connects to communication around the matter."],
          "supportive_indications": ["The repeated significator supports movement."],
          "challenging_indications": ["Saturn adds delay or effort."],
          "weight": "Moderate supporting evidence",
          "limitations": ["This is supporting evidence, not a standalone answer."],
          "model": "ignored-model"
        }
        """,
        "mock-model",
    )

    assert interpretation.model == "mock-model"
    assert interpretation.title == "Ruling Planet Basis"
    assert interpretation.weight == "Moderate supporting evidence"


def test_prashna_ruling_planet_interpretation_rejects_invalid_json() -> None:
    from app.services.prashna_predictions import (
        parse_prashna_ruling_planet_interpretation_json,
    )

    try:
        parse_prashna_ruling_planet_interpretation_json("not-json", "mock-model")
    except RuntimeError as exc:
        assert "invalid JSON" in str(exc)
    else:
        raise AssertionError("Invalid ruling planet interpretation JSON should fail")


def prashna_ruling_planet_interpretation_payload(
    instant_prashna_payload: dict[str, Any],
) -> dict[str, Any]:
    from app.models import InstantPrashnaRequest
    from app.services.kp_calculator import calculate_instant_prashna_response

    response = calculate_instant_prashna_response(
        InstantPrashnaRequest.model_validate(
            {**instant_prashna_payload, "include_prediction": False}
        )
    )
    return {
        "question": response.question,
        "calculated_datetime": response.calculated_datetime.model_dump(),
        "location": response.location.model_dump(),
        "settings": response.settings.model_dump(),
        "ruling_planets": response.kp_chart.direct_ruling_planets.model_dump(),
        "kp_chart": response.kp_chart.model_dump(),
        "house_significators": response.house_significators.model_dump(),
    }


def test_prashna_ruling_planets_interpretation_endpoint_shape(
    client: TestClient,
    instant_prashna_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    from app.models import PrashnaRulingPlanetInterpretationResponse

    def mock_interpretation(_: Any) -> PrashnaRulingPlanetInterpretationResponse:
        return PrashnaRulingPlanetInterpretationResponse(
            title="Ruling Planet Basis",
            summary="The ruling planets add context without replacing the answer.",
            question_connection=["Mercury connects the question to communication."],
            supportive_indications=["A repeated planet supports movement."],
            challenging_indications=["Saturn may add delay."],
            weight="Moderate supporting evidence",
            limitations=["This is supporting evidence, not a standalone answer."],
            model="mock-model",
        )

    monkeypatch.setattr(
        "app.main.calculate_prashna_ruling_planet_interpretation_response",
        mock_interpretation,
    )

    response = client.post(
        "/api/ai/prashna-ruling-planets-interpretation",
        json=prashna_ruling_planet_interpretation_payload(instant_prashna_payload),
    )

    assert response.status_code == 200
    assert response.json() == {
        "title": "Ruling Planet Basis",
        "summary": "The ruling planets add context without replacing the answer.",
        "question_connection": ["Mercury connects the question to communication."],
        "supportive_indications": ["A repeated planet supports movement."],
        "challenging_indications": ["Saturn may add delay."],
        "weight": "Moderate supporting evidence",
        "limitations": ["This is supporting evidence, not a standalone answer."],
        "model": "mock-model",
    }


def test_prashna_ruling_planets_interpretation_missing_api_key_returns_503(
    client: TestClient,
    instant_prashna_payload: dict[str, Any],
    monkeypatch: Any,
) -> None:
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)

    response = client.post(
        "/api/ai/prashna-ruling-planets-interpretation",
        json=prashna_ruling_planet_interpretation_payload(instant_prashna_payload),
    )

    assert response.status_code == 503
    assert "OPENAI_API_KEY" in response.json()["detail"]


def today_prediction_payload() -> dict[str, Any]:
    return {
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


def house_prediction_payload() -> dict[str, Any]:
    return {
        "house_number": 4,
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


def test_house_prediction_defaults_to_birth_chart_mode() -> None:
    from app.models import HousePredictionRequest

    request = HousePredictionRequest.model_validate(house_prediction_payload())

    assert request.mode == "birth_chart"
    assert request.question is None


def test_house_prediction_accepts_instant_prashna_mode_and_question() -> None:
    from app.models import HousePredictionRequest

    request = HousePredictionRequest.model_validate(
        {
            **house_prediction_payload(),
            "mode": "instant_prashna",
            "question": "Will I get a job change in the next 3 months?",
        }
    )

    assert request.mode == "instant_prashna"
    assert request.question == "Will I get a job change in the next 3 months?"


def test_birth_chart_house_prediction_prompt_keeps_reference_notes() -> None:
    from app.models import HousePredictionRequest
    from app.services.ai_predictions import build_house_prediction_prompt

    request = HousePredictionRequest.model_validate(house_prediction_payload())
    prompt = build_house_prediction_prompt(
        request,
        "Source file: 4th House Notes\nReference guidance for property.",
    )

    assert "natal house indication only" in prompt
    assert "Reference notes available to the backend:" in prompt
    assert "Source file: 4th House Notes" in prompt
    assert "Reference guidance for property." in prompt


def test_instant_prashna_house_prediction_prompt_uses_question_without_references() -> None:
    from app.models import HousePredictionRequest
    from app.services.ai_predictions import build_house_prediction_prompt

    request = HousePredictionRequest.model_validate(
        {
            **house_prediction_payload(),
            "mode": "instant_prashna",
            "question": "Will I get a job change in the next 3 months?",
        }
    )
    prompt = build_house_prediction_prompt(
        request,
        "Source file: 4th House Notes\nReference guidance for property.",
    )

    assert "selected-house Instant Prashna prediction" in prompt
    assert "Will I get a job change in the next 3 months?" in prompt
    assert "Use the user's Prashna question as the primary interpretive frame." in prompt
    assert "Treat selected house significators and Bhava Chalit occupants as the main technical evidence." in prompt
    assert "natal house indication only" not in prompt
    assert "Reference notes available to the backend:" not in prompt
    assert "Source file: 4th House Notes" not in prompt
    assert "Reference guidance for property." not in prompt


def test_today_prediction_shape(client: TestClient, monkeypatch: Any) -> None:
    from app.models import TodayPredictionResponse

    def mock_prediction(_: Any) -> TodayPredictionResponse:
        return TodayPredictionResponse(prediction="Mocked AI response")

    monkeypatch.setattr("app.main.calculate_today_prediction_response", mock_prediction)

    response = client.post("/api/ai/today-prediction-kp", json=today_prediction_payload())

    assert response.status_code == 200
    assert response.json() == {"prediction": "Mocked AI response"}


def test_today_prediction_prompt_includes_reference_notes() -> None:
    from app.models import TodayPredictionRequest
    from app.services.ai_predictions import build_today_prediction_prompt

    request = TodayPredictionRequest.model_validate(today_prediction_payload())
    prompt = build_today_prediction_prompt(
        request,
        "Source file: General Predictions\nReference guidance for the day.",
    )

    assert "Reference notes available to the backend:" in prompt
    assert "Source file: General Predictions" in prompt
    assert "Reference guidance for the day." in prompt
    assert "Moon Star Lord (STL) & its House: Su, 11 house, Libra" in prompt


def test_house_prediction_shape(client: TestClient, monkeypatch: Any) -> None:
    from app.models import (
        HousePredictionMetadataResponse,
        HousePredictionResponse,
        HousePredictionSectionsResponse,
    )

    def mock_prediction(_: Any) -> HousePredictionResponse:
        return HousePredictionResponse(
            house_number=4,
            title="4th House: Home and Property",
            summary="Mocked summary",
            prediction=HousePredictionSectionsResponse(
                main="Mocked main",
                sign_lord="Mocked sign lord",
                star_lord="Mocked star lord",
                sub_lord="Mocked sub lord",
                occupants="Mocked occupants",
            ),
            opportunities=["Mocked opportunity"],
            cautions=["Mocked caution"],
            technical_reasoning=["Mocked reasoning"],
            used_reference_notes=["Mocked note"],
            limitations=["Mocked limitation"],
            metadata=HousePredictionMetadataResponse(
                model="mock-model",
                reference_notes_available=True,
            ),
        )

    monkeypatch.setattr("app.main.calculate_house_prediction_response", mock_prediction)

    response = client.post("/api/ai/house-prediction", json=house_prediction_payload())

    assert response.status_code == 200
    assert response.json() == {
        "house_number": 4,
        "title": "4th House: Home and Property",
        "summary": "Mocked summary",
        "prediction": {
            "main": "Mocked main",
            "sign_lord": "Mocked sign lord",
            "star_lord": "Mocked star lord",
            "sub_lord": "Mocked sub lord",
            "occupants": "Mocked occupants",
        },
        "opportunities": ["Mocked opportunity"],
        "cautions": ["Mocked caution"],
        "technical_reasoning": ["Mocked reasoning"],
        "used_reference_notes": ["Mocked note"],
        "limitations": ["Mocked limitation"],
        "metadata": {
            "prediction_type": "house_natal",
            "model": "mock-model",
            "reference_notes_available": True,
        },
    }


def test_house_prediction_rejects_house_mismatch(client: TestClient) -> None:
    payload = house_prediction_payload()
    payload["chart_context"]["selected_house"]["house_number"] = 5

    response = client.post("/api/ai/house-prediction", json=payload)

    assert response.status_code == 422


def test_house_prediction_rejects_invalid_signification(client: TestClient) -> None:
    payload = house_prediction_payload()
    payload["chart_context"]["selected_house"]["house_significator"]["levels"][0][
        "items"
    ][0]["significations"] = [2, 13]

    response = client.post("/api/ai/house-prediction", json=payload)

    assert response.status_code == 422


def test_today_prediction_rejects_invalid_rashi(client: TestClient) -> None:
    payload = today_prediction_payload()
    payload["transit_node_ra_in_base_rp_sign"]["rashi"] = "Capricon"

    response = client.post("/api/ai/today-prediction-kp", json=payload)

    assert response.status_code == 422


def test_today_prediction_rejects_invalid_planet(client: TestClient) -> None:
    payload = today_prediction_payload()
    payload["transit_node_ra_in_base_rp_sign"]["planet"] = "Re"

    response = client.post("/api/ai/today-prediction-kp", json=payload)

    assert response.status_code == 422


def test_today_prediction_accepts_missing_transit_nodes(
    client: TestClient,
    monkeypatch: Any,
) -> None:
    from app.models import TodayPredictionResponse

    def mock_prediction(_: Any) -> TodayPredictionResponse:
        return TodayPredictionResponse(prediction="Mocked AI response")

    monkeypatch.setattr("app.main.calculate_today_prediction_response", mock_prediction)
    payload = today_prediction_payload()
    del payload["transit_node_ke_in_base_rp_sign"]
    del payload["transit_node_ra_in_base_rp_sign"]

    response = client.post("/api/ai/today-prediction-kp", json=payload)

    assert response.status_code == 200
    assert response.json() == {"prediction": "Mocked AI response"}
