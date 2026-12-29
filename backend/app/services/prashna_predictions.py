import json
import os
from dataclasses import dataclass
from datetime import UTC, datetime
from json import JSONDecodeError
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI

from app.models import (
    BhavaChalitChartResponse,
    BirthDateTimeRequest,
    CalculationSettingsRequest,
    HouseSignificatorsChartResponse,
    KpChartResponse,
    LocationRequest,
    PrashnaOverviewResponse,
    PrashnaPredictionMetadataResponse,
    PrashnaPredictionResponse,
    PrashnaRulingPlanetInterpretationRequest,
    PrashnaRulingPlanetInterpretationResponse,
)
from app.services.ai_config import (
    DEFAULT_OPENAI_MODEL,
    PRASHNA_PREDICTION_TEMPERATURE,
    PRASHNA_RULING_PLANET_INTERPRETATION_TEMPERATURE,
)

load_dotenv()

DEFAULT_PROMPT_LOG_PATH = (
    Path(__file__).resolve().parents[2] / "logs" / "prashna_prediction_prompts.txt"
)


@dataclass(frozen=True)
class PrashnaPredictionContext:
    question: str
    calculated_datetime: BirthDateTimeRequest
    location: LocationRequest
    settings: CalculationSettingsRequest
    kp_chart: KpChartResponse
    bhava_chalit_chart: BhavaChalitChartResponse
    house_significators: HouseSignificatorsChartResponse


@dataclass(frozen=True)
class PrashnaPredictionResult:
    overview: PrashnaOverviewResponse
    prediction: PrashnaPredictionResponse


def format_json_for_prompt(value: object) -> str:
    return json.dumps(value, indent=2, ensure_ascii=False)


def build_compact_cusp_rows(context: PrashnaPredictionContext) -> list[dict[str, object]]:
    return [
        {
            "house": index,
            "sign": cusp.sign,
            "RL": cusp.kp.rasi_lord,
            "STL": cusp.kp.star_lord,
            "SL": cusp.kp.sub_lord,
        }
        for index, cusp in enumerate(context.kp_chart.cusps, start=1)
    ]


def build_compact_planet_rows(context: PrashnaPredictionContext) -> list[dict[str, str]]:
    return [
        {
            "planet": planet.label,
            "sign": planet.sign,
            "RL": planet.kp.rasi_lord,
            "STL": planet.kp.star_lord,
            "SL": planet.kp.sub_lord,
        }
        for planet in context.kp_chart.planets
    ]


def build_bhava_planet_positions(
    context: PrashnaPredictionContext,
) -> list[dict[str, object]]:
    return [
        {
            "planet": planet.name,
            "short_name": planet.short_name,
            "bhava_house": planet.bhava_house_number,
            "rashi_sign": planet.rashi_sign,
            "degree": planet.degree,
            "retrograde": planet.state_flags.retrograde,
            "combust": planet.state_flags.combust,
            "exalted": planet.state_flags.exalted,
            "debilitated": planet.state_flags.debilitated,
        }
        for house in context.bhava_chalit_chart.houses
        for planet in house.planets
    ]


def build_house_significators_json(
    context: PrashnaPredictionContext,
) -> list[dict[str, object]]:
    return [
        house.model_dump(mode="json")
        for house in context.house_significators.houses
    ]


def build_direct_ruling_planets_json(
    context: PrashnaPredictionContext,
) -> dict[str, object]:
    return context.kp_chart.direct_ruling_planets.model_dump(mode="json")


def build_optional_compact_cusp_rows(
    chart: KpChartResponse | None,
) -> list[dict[str, object]]:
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


def build_optional_compact_planet_rows(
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


def build_optional_house_significators_json(
    house_significators: HouseSignificatorsChartResponse | None,
) -> list[dict[str, object]]:
    if house_significators is None:
        return []

    return [
        house.model_dump(mode="json")
        for house in house_significators.houses
    ]


def format_optional_calculated_datetime(
    calculated_datetime: BirthDateTimeRequest | None,
) -> str:
    if calculated_datetime is None:
        return "Not supplied"

    return (
        f"{calculated_datetime.year:04d}-{calculated_datetime.month:02d}-"
        f"{calculated_datetime.day:02d} {calculated_datetime.hour:02d}:"
        f"{calculated_datetime.minute:02d}:{calculated_datetime.second:02d}"
    )


def log_prashna_prediction_prompt(
    prompt: str,
    context: PrashnaPredictionContext,
) -> None:
    prompt_log_path = Path(
        os.getenv("PRASHNA_PREDICTION_PROMPT_LOG_PATH", str(DEFAULT_PROMPT_LOG_PATH))
    )
    timestamp = datetime.now(UTC).isoformat()
    entry = (
        "\n"
        + "=" * 96
        + "\n"
        + f"Generated at: {timestamp}\n"
        + f"Question: {context.question}\n"
        + f"Location: {context.location.name}\n"
        + "-" * 96
        + "\n"
        + prompt
        + "\n"
    )

    try:
        prompt_log_path.parent.mkdir(parents=True, exist_ok=True)
        with prompt_log_path.open("a", encoding="utf-8") as file:
            file.write(entry)
    except OSError:
        # Prompt logging is only a local testing aid. Prediction generation should
        # not fail because the debug file cannot be written.
        return


def build_prashna_prediction_prompt(
    context: PrashnaPredictionContext,
) -> str:
    calculated_datetime = context.calculated_datetime
    calculated_at = (
        f"{calculated_datetime.year:04d}-{calculated_datetime.month:02d}-"
        f"{calculated_datetime.day:02d} {calculated_datetime.hour:02d}:"
        f"{calculated_datetime.minute:02d}:{calculated_datetime.second:02d}"
    )

    prompt = f"""Act as an expert KP (Krishnamurti Paddhati) astrologer.

You are generating an Instant Prashna reading for the user's direct question.

Important rules:
- Use the Current chart facts section as the primary truth.
- Use KP rules, ruling planets, cusps, sub lords, star lords, Bhava Chalit occupants, and house significators where relevant.
- Do not invent chart facts that are not present in the supplied context.
- Never state a planet is in a house, sign, star lord, or sub lord unless that fact appears in Current chart facts.
- Do not claim certainty. Present this as interpretive guidance, not a guaranteed outcome.
- Be candid about delays, denial, obstacles, losses, disputes, separation, health stress, or instability when the chart indicates them.
- Balance candor with responsible guidance. Avoid panic, fatalism, insults, or fear-based wording.
- Distinguish stronger indications from weaker possibilities.
- Do not include online sources or claim web browsing.
- Return valid JSON only. Do not wrap it in markdown.

User question:
{context.question}

Prashna calculation details:
- Calculated at: {calculated_at}
- Location: {context.location.name}, lat {context.location.latitude}, lon {context.location.longitude}, timezone offset {context.location.timezone}
- Ayanamsa mode: {context.settings.ayanamsa_mode}
- House cusp method: {context.settings.house_cusp_method}
- True nodes: {context.settings.use_true_nodes}
- Western planets included: {context.settings.include_western_planets}

Current chart facts:

KP cusp table JSON:
Each row contains only House, Sign, RL (rashi lord), STL (star lord), and SL (sub lord).
{format_json_for_prompt(build_compact_cusp_rows(context))}

KP planetary position table JSON:
Each row contains only Planet, Sign, RL (rashi lord), STL (star lord), and SL (sub lord).
{format_json_for_prompt(build_compact_planet_rows(context))}

Bhava Chalit planet placements JSON:
Use this as the source of truth for physical house placement.
{format_json_for_prompt(build_bhava_planet_positions(context))}

House significators JSON:
{format_json_for_prompt(build_house_significators_json(context))}

Direct ruling planets JSON:
{format_json_for_prompt(build_direct_ruling_planets_json(context))}

Return JSON in this exact shape:
{{
  "overview": {{
    "verdict_tone": "favourable",
    "verdict_label": "short label",
    "summary": "2-3 sentence overview for the Overview tab",
    "expectations": ["short expectation", "short expectation", "short expectation"],
    "general_guidance": "short practical guidance",
    "basis_label": "Based on Ruling Planets"
  }},
  "prediction": {{
    "title": "short title",
    "summary": "brief summary",
    "answer": "direct answer to the user's question",
    "supporting_factors": ["factor"],
    "challenging_factors": ["factor"],
    "detailed_reasoning": ["reasoning point"],
    "technical_reasoning": ["technical KP reasoning point"],
    "limitations": ["limitation"]
  }}
}}

Use exactly one of these strings for overview.verdict_tone:
"favourable", "mixed", "challenging", "neutral".

Keep overview fields compact and UI-ready. Put fuller explanation in prediction fields."""

    log_prashna_prediction_prompt(prompt, context)
    return prompt


def build_prashna_ruling_planet_interpretation_prompt(
    request: PrashnaRulingPlanetInterpretationRequest,
) -> str:
    location_label = "Not supplied"
    if request.location is not None:
        location_label = (
            f"{request.location.name}, lat {request.location.latitude}, "
            f"lon {request.location.longitude}, timezone offset "
            f"{request.location.timezone}"
        )

    return f"""Act as an expert KP (Krishnamurti Paddhati) astrologer.

You are generating a ruling-planets basis note for an Instant Prashna reading.

Important rules:
- Use the user's Prashna question as the interpretive frame.
- Interpret direct ruling planets only as supporting evidence for the existing Prashna reading.
- Do not produce a final duplicate answer to the Prashna question.
- Do not override, replace, or contradict the main Prashna prediction.
- Use supplied KP cusp, planetary, and house significator context when available.
- Do not invent chart facts that are not present in the supplied context.
- Do not use external documents, online sources, or web browsing.
- Keep the tone explanatory and measured.
- Return valid JSON only. Do not wrap it in markdown.

User question:
{request.question}

Prashna calculation details:
- Calculated at: {format_optional_calculated_datetime(request.calculated_datetime)}
- Location: {location_label}
- Ayanamsa mode: {request.settings.ayanamsa_mode}
- House cusp method: {request.settings.house_cusp_method}
- True nodes: {request.settings.use_true_nodes}
- Western planets included: {request.settings.include_western_planets}

Direct ruling planets JSON:
{format_json_for_prompt(request.ruling_planets.model_dump(mode="json"))}

Optional KP cusp table JSON:
Each row contains only House, Sign, RL (rashi lord), STL (star lord), and SL (sub lord).
{format_json_for_prompt(build_optional_compact_cusp_rows(request.kp_chart))}

Optional KP planetary position table JSON:
Each row contains only Planet, Sign, RL (rashi lord), STL (star lord), and SL (sub lord).
{format_json_for_prompt(build_optional_compact_planet_rows(request.kp_chart))}

Optional house significators JSON:
{format_json_for_prompt(build_optional_house_significators_json(request.house_significators))}

Return JSON in this exact shape:
{{
  "title": "short title",
  "summary": "2-3 sentence explanation of how ruling planets color the Prashna reading without giving a duplicate final answer",
  "question_connection": ["how a ruling planet connects to the question"],
  "supportive_indications": ["supportive ruling-planet indication"],
  "challenging_indications": ["challenging or qualifying ruling-planet indication"],
  "weight": "short assessment of how much weight ruling planets add as supporting evidence",
  "limitations": ["limitation"]
}}

Keep every array item concise. If ruling planets do not strongly connect to the question,
say so in weight and limitations instead of forcing a conclusion."""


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


def parse_prashna_prediction_json(
    raw_prediction: str,
    model: str,
    reference_notes_available: bool,
) -> PrashnaPredictionResult:
    try:
        payload = json.loads(normalize_json_payload(raw_prediction))
    except JSONDecodeError as exc:
        raise RuntimeError("OpenAI returned invalid JSON for Prashna prediction") from exc

    overview = PrashnaOverviewResponse(**payload["overview"])
    prediction_payload = payload["prediction"]
    prediction = PrashnaPredictionResponse(
        **{
            **prediction_payload,
            "metadata": PrashnaPredictionMetadataResponse(
                model=model,
                reference_notes_available=reference_notes_available,
            ),
        }
    )

    return PrashnaPredictionResult(overview=overview, prediction=prediction)


def parse_prashna_ruling_planet_interpretation_json(
    raw_interpretation: str,
    model: str,
) -> PrashnaRulingPlanetInterpretationResponse:
    try:
        payload = json.loads(normalize_json_payload(raw_interpretation))
    except JSONDecodeError as exc:
        raise RuntimeError(
            "OpenAI returned invalid JSON for Prashna ruling planet interpretation"
        ) from exc

    return PrashnaRulingPlanetInterpretationResponse(
        **{
            **payload,
            "model": model,
        }
    )


def calculate_prashna_prediction_response(
    context: PrashnaPredictionContext,
) -> PrashnaPredictionResult:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", DEFAULT_OPENAI_MODEL)
    client = OpenAI(api_key=api_key)
    response = client.responses.create(
        model=model,
        input=build_prashna_prediction_prompt(context),
        temperature=PRASHNA_PREDICTION_TEMPERATURE,
    )

    prediction = response.output_text.strip()
    if not prediction:
        raise RuntimeError("OpenAI returned an empty Prashna prediction")

    return parse_prashna_prediction_json(
        prediction,
        model,
        False,
    )


def calculate_prashna_ruling_planet_interpretation_response(
    request: PrashnaRulingPlanetInterpretationRequest,
) -> PrashnaRulingPlanetInterpretationResponse:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", DEFAULT_OPENAI_MODEL)
    client = OpenAI(api_key=api_key)
    response = client.responses.create(
        model=model,
        input=build_prashna_ruling_planet_interpretation_prompt(request),
        temperature=PRASHNA_RULING_PLANET_INTERPRETATION_TEMPERATURE,
    )

    interpretation = response.output_text.strip()
    if not interpretation:
        raise RuntimeError(
            "OpenAI returned an empty Prashna ruling planet interpretation"
        )

    return parse_prashna_ruling_planet_interpretation_json(
        interpretation,
        model,
    )
