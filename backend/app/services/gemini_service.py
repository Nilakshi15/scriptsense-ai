"""
gemini_service.py
-----------------
Google Gemini AI service for ScriptSense.

Uses the latest google-genai SDK.

Purpose:
- Explain medical reports
- Never diagnose
- Never prescribe
- Return structured JSON only
"""

import json
import re
from typing import Any, Dict

from google import genai

from app.config import settings

DISCLAIMER = (
    "This information is for educational purposes only and does not replace "
    "professional medical advice."
)

SYSTEM_INSTRUCTION = """
You are ScriptSense, an AI Medical Educator.

Your ONLY job is to explain medical reports.

NEVER:
- Diagnose diseases
- Prescribe medicines
- Recommend treatments
- Predict medical outcomes

Explain every medical term as if teaching a 15-year-old.

For every entity provide:

- what_is_it
- why_it_matters
- current_status
- general_advice
- when_to_consult_doctor

Each explanation must be under 80 words.

Return STRICT JSON ONLY.

No markdown.

No extra text.
"""

RESPONSE_SCHEMA = """
Return JSON exactly like:

{
  "summary":"",
  "recommendation":"",
  "entities":[
    {
      "name":"",
      "category":"biomarker | disease | medicine",
      "matched_text":"",
      "current_value":"",
      "normal_range":"",
      "severity":"normal | mild | moderate | severe",
      "is_abnormal":true,
      "what_is_it":"",
      "why_it_matters":"",
      "current_status":"",
      "general_advice":"",
      "when_to_consult_doctor":""
    }
  ]
}
"""


def extract_json(text: str) -> Dict[str, Any]:
    text = text.strip()

    text = re.sub(r"^```json", "", text)
    text = re.sub(r"^```", "", text)
    text = re.sub(r"```$", "", text)

    return json.loads(text)


def analyze_report_text(raw_text: str):

    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY not found in .env")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    prompt = f"""
{SYSTEM_INSTRUCTION}

{RESPONSE_SCHEMA}

Medical Report:

----------------

{raw_text[:12000]}

----------------

Identify:

- Biomarkers
- Diseases
- Medicines
- Abnormal values

Compare biomarker values with their normal ranges.

Fill every field.

Return JSON only.
"""

    response = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
    )

    data = extract_json(response.text)

    data.setdefault("summary", "")
    data.setdefault("recommendation", "")
    data.setdefault("entities", [])

    data["disclaimer"] = DISCLAIMER

    return data