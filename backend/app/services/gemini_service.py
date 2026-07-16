"""
gemini_service.py
-----------------
Uses the new Google Gen AI SDK (google-genai).

Takes OCR text from a medical report and returns structured JSON
containing educational explanations only.

Never diagnoses.
Never prescribes.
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
You are ScriptSense, an AI medical educator.

Your ONLY purpose is to explain medical reports.

Never:
- Diagnose diseases
- Prescribe medicines
- Recommend treatments
- Predict health outcomes

Explain every medical term in language understandable by a 15-year-old.

For every entity provide:

- what_is_it
- why_it_matters
- current_status
- general_advice
- when_to_consult_doctor

Each explanation must be under 80 words.

Return STRICT JSON ONLY.
"""

RESPONSE_SCHEMA_HINT = """
Return JSON in this exact format:

{
  "summary": "...",
  "recommendation": "...",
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


def _extract_json(text: str) -> Dict[str, Any]:
    text = text.strip()
    text = re.sub(r"^```json", "", text)
    text = re.sub(r"^```", "", text)
    text = re.sub(r"```$", "", text)
    return json.loads(text)


def analyze_report_text(raw_text: str) -> Dict[str, Any]:

    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY missing in .env")

    client = genai.Client(api_key=settings.GEMINI_API_KEY)

    prompt = f"""
{SYSTEM_INSTRUCTION}

{RESPONSE_SCHEMA_HINT}

Medical Report:

----------------------
{raw_text[:12000]}
----------------------

Identify biomarkers, diseases and medicines.

Explain them.

Return JSON only.
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
    )

    text = response.text

    data = _extract_json(text)

    data.setdefault("summary", "")
    data.setdefault("recommendation", "")
    data.setdefault("entities", [])

    data["disclaimer"] = DISCLAIMER

    return data