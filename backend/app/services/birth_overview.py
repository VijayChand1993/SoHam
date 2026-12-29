import json
import os
from datetime import UTC, datetime
from json import JSONDecodeError

from dotenv import load_dotenv
from openai import OpenAI

from app.models import (
    BirthAiMetadataResponse,
    BirthDateTimeRequest,
    BirthOverviewRequest,
    BirthOverviewResponse,
)
from app.services.ai_config import (
    BIRTH_OVERVIEW_TEMPERATURE,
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


def build_birth_overview_prompt(
    request: BirthOverviewRequest,
    *,
    as_of: BirthDateTimeRequest | None = None,
) -> str:
    context = build_birth_chart_ai_context(request, as_of=as_of)

    return f"""Act as an expert KP (Krishnamurti Paddhati) astrologer.

You are generating a natal birth-chart overview for the Chart Explorer Overview tab.

Important rules:
- Use natal birth-chart language only.
- Do not use Prashna, horary, instant question, or single-question wording.
- Do not answer a single question.
- Use the supplied chart facts as the only technical evidence.
- Do not invent chart facts that are not present in the supplied context.
- Use KP cusps, planet lords, Bhava Chalit placements, house significators, and the current Vimshottari period where relevant.
- Be candid about difficult combinations, delays, pressure, health stress, relationship friction, losses, or instability when indicated.
- Balance candor with constructive guidance. Avoid panic, fatalism, insults, or fear-based wording.
- Keep all fields compact and UI-ready.
- Write public-facing Overview card text for a non-astrologer in plain, simple English.
- Do not use astrological jargon in chart_at_glance.title, chart_at_glance.summary, chart_at_glance.highlights[].label, chart_at_glance.highlights[].value, chart_at_glance.highlights[].basis, life_area_outlook[].summary, or life_area_outlook[].key_factors.
- Avoid jargon such as cusp, sub lord, star lord, rashi lord, nakshatra, bhava, significator, retrograde, combust, transit, ascendant, aspect, planet placement, dasha, antardasha, pratyantardasha, mahadasha, Vimshottari, KP, house lord, and ruling planet in those plain-language fields.
- You may use astrological terms only in planetary_period fields and today_guidance fields.
- Enforce word limits strictly: chart_at_glance.summary under 30 words; each chart_at_glance.highlights[].basis item under 10 words; each life_area_outlook[].summary under 10 words; each life_area_outlook[].key_factors item under 10 words; planetary_period.summary under 25 words; today_guidance.summary under 25 words.
- Do not include online sources or claim web browsing.
- Return valid JSON only. Do not wrap it in markdown.

Birth chart AI context JSON:
{format_birth_chart_ai_context_for_prompt(context)}

Return JSON in this exact shape:
{{
  "chart_at_glance": {{
    "title": "plain-English overview title with no astrological jargon",
    "summary": "plain-English overview under 30 words with no astrological jargon",
    "highlights": [
      {{
        "label": "Key Strength",
        "value": "short plain-English value",
        "basis": ["plain-English basis under 10 words, no jargon"]
      }},
      {{
        "label": "Opportunity",
        "value": "short plain-English value",
        "basis": ["plain-English basis under 10 words, no jargon"]
      }},
      {{
        "label": "Attention",
        "value": "short plain-English value",
        "basis": ["plain-English basis under 10 words, no jargon"]
      }}
    ]
  }},
  "life_area_outlook": [
    {{
      "id": "career",
      "title": "Career & Work",
      "score": 0,
      "status": "supportive",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }},
    {{
      "id": "marriage",
      "title": "Marriage & Relationships",
      "score": 0,
      "status": "mixed",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }},
    {{
      "id": "wealth",
      "title": "Wealth & Finances",
      "score": 0,
      "status": "supportive",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }},
    {{
      "id": "home",
      "title": "Home & Property",
      "score": 0,
      "status": "mixed",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }},
    {{
      "id": "children",
      "title": "Children & Education",
      "score": 0,
      "status": "supportive",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }},
    {{
      "id": "health",
      "title": "Health & Wellbeing",
      "score": 0,
      "status": "attention",
      "summary": "plain-English summary under 10 words",
      "key_factors": ["plain-English hover detail under 10 words, no jargon"]
    }}
  ],
  "planetary_period": {{
    "mahadasha": "current mahadasha from context",
    "antardasha": "current antardasha from context",
    "pratyantardasha": "current pratyantardasha from context or null",
    "summary": "current period interpretation under 25 words, astrology terms allowed",
    "start_date": "period start from context or null",
    "end_date": "period end from context or null"
  }},
  "today_guidance": {{
    "date_label": "today's date label",
    "title": "compact guidance title",
    "summary": "practical daily guidance under 25 words, astrology terms allowed",
    "basis_label": "Based on today's ruling planets"
  }}
}}

Use exactly these life_area_outlook ids once each:
"career", "marriage", "wealth", "home", "children", "health".

Use exactly one of these strings for each life_area_outlook.status:
"supportive", "mixed", "attention".

Scores must be integers from 0 to 100."""


def parse_birth_overview_json(
    raw_overview: str,
    model: str,
) -> BirthOverviewResponse:
    try:
        payload = json.loads(normalize_json_payload(raw_overview))
    except JSONDecodeError as exc:
        raise RuntimeError("OpenAI returned invalid JSON for birth overview") from exc

    return BirthOverviewResponse(
        **{
            **payload,
            "metadata": BirthAiMetadataResponse(
                model=model,
                generated_at=datetime.now(UTC).isoformat(),
            ),
        }
    )


def calculate_birth_overview_response(
    request: BirthOverviewRequest,
) -> BirthOverviewResponse:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", DEFAULT_OPENAI_MODEL)
    client = OpenAI(api_key=api_key)
    response = client.responses.create(
        model=model,
        input=build_birth_overview_prompt(request),
        temperature=BIRTH_OVERVIEW_TEMPERATURE,
    )

    overview = response.output_text.strip()
    if not overview:
        raise RuntimeError("OpenAI returned an empty birth overview")

    return parse_birth_overview_json(overview, model)
