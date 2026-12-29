import json
import os
from datetime import UTC, datetime
from json import JSONDecodeError

from dotenv import load_dotenv
from openai import OpenAI

from app.models import (
    BirthAiMetadataResponse,
    BirthDateTimeRequest,
    BirthPredictionRequest,
    BirthPredictionResponse,
)
from app.services.ai_config import (
    BIRTH_PREDICTIONS_TEMPERATURE,
    DEFAULT_OPENAI_MODEL,
)
from app.services.birth_chart_context import (
    build_birth_chart_ai_context,
    format_birth_chart_ai_context_for_prompt,
)

load_dotenv()


def normalize_json_payload(raw_prediction: str) -> str:
    payload = raw_prediction.strip()
    if not payload.startswith("```"):
        return payload

    lines = payload.splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines).strip()


def format_selected_life_area(request: BirthPredictionRequest) -> str:
    if request.selected_life_area is None:
        return "None selected. Generate all six life areas with balanced detail."

    return (
        f"{request.selected_life_area}. Still return all six life areas, but give "
        "this area especially careful reasoning."
    )


def build_birth_prediction_prompt(
    request: BirthPredictionRequest,
    *,
    as_of: BirthDateTimeRequest | None = None,
) -> str:
    context = build_birth_chart_ai_context(request, as_of=as_of)

    return f"""Act as an expert KP (Krishnamurti Paddhati) astrologer.

You are generating detailed natal birth-chart predictions for the Chart Explorer Predictions tab.

Important rules:
- Use natal birth-chart language only.
- Do not use Prashna, horary, instant question, or single-question wording.
- Do not answer a single question.
- Use the supplied chart facts as the only technical evidence.
- Do not invent chart facts that are not present in the supplied context.
- Use KP cusps, planet lords, Bhava Chalit placements, house significators, and the current Vimshottari period where relevant.
- Be candid about difficult combinations, delays, pressure, health stress, relationship friction, losses, or instability when indicated.
- Balance candor with constructive guidance. Avoid panic, fatalism, insults, or fear-based wording.
- Distinguish strong indications from weaker possibilities.
- Do not include online sources or claim web browsing.
- Return valid JSON only. Do not wrap it in markdown.

Selected life area focus:
{format_selected_life_area(request)}

Birth chart AI context JSON:
{format_birth_chart_ai_context_for_prompt(context)}

Return JSON in this exact shape:
{{
  "overview": {{
    "title": "compact predictions title",
    "summary": "2-3 sentence natal prediction summary across the chart"
  }},
  "life_area_predictions": [
    {{
      "id": "career",
      "title": "Career & Work",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "supportive",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [10],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }},
    {{
      "id": "marriage",
      "title": "Marriage & Relationships",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "mixed",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [7],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }},
    {{
      "id": "wealth",
      "title": "Wealth & Finances",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "supportive",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [2, 11],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }},
    {{
      "id": "home",
      "title": "Home & Property",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "mixed",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [4],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }},
    {{
      "id": "children",
      "title": "Children & Education",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "supportive",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [5],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }},
    {{
      "id": "health",
      "title": "Health & Wellbeing",
      "summary": "brief summary",
      "prediction": "detailed but concise prediction for this life area",
      "score": 0,
      "status": "attention",
      "supporting_factors": ["supportive chart factor"],
      "challenging_factors": ["challenging chart factor"],
      "relevant_houses": [1, 6],
      "relevant_planets": ["planet names or short names"],
      "technical_reasoning": ["KP technical reasoning point"],
      "timing_notes": ["timing note using current dasha if relevant"],
      "limitations": ["limitation"]
    }}
  ]
}}

Use exactly these life_area_predictions ids once each:
"career", "marriage", "wealth", "home", "children", "health".

Use exactly one of these strings for each life_area_predictions.status:
"supportive", "mixed", "attention".

Scores must be integers from 0 to 100.
Every relevant_houses value must be a house number from 1 to 12.
Return all six life areas even when a selected life area is supplied."""


def parse_birth_prediction_json(
    raw_prediction: str,
    model: str,
) -> BirthPredictionResponse:
    try:
        payload = json.loads(normalize_json_payload(raw_prediction))
    except JSONDecodeError as exc:
        raise RuntimeError("OpenAI returned invalid JSON for birth prediction") from exc

    return BirthPredictionResponse(
        **{
            **payload,
            "metadata": BirthAiMetadataResponse(
                model=model,
                generated_at=datetime.now(UTC).isoformat(),
            ),
        }
    )


def calculate_birth_prediction_response(
    request: BirthPredictionRequest,
) -> BirthPredictionResponse:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", DEFAULT_OPENAI_MODEL)
    client = OpenAI(api_key=api_key)
    response = client.responses.create(
        model=model,
        input=build_birth_prediction_prompt(request),
        temperature=BIRTH_PREDICTIONS_TEMPERATURE,
    )

    prediction = response.output_text.strip()
    if not prediction:
        raise RuntimeError("OpenAI returned an empty birth prediction")

    return parse_birth_prediction_json(prediction, model)
