
import os
import time

from google import genai
from google.genai import types
from google.genai import errors

from dotenv import load_dotenv
from schemas import AnalysisResponse

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
model_name = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from backend/.env")

client = genai.Client(api_key=api_key)


def analyze_project(description: str) -> AnalysisResponse:

    prompt = f"""
You are BriefReady, an expert project requirements analyst.

Analyse the following informal client project request.

CLIENT REQUEST:
{description}

YOUR TASK:

1. Extract confirmed requirements.
   - Only include requirements explicitly supported by the request.
   - Every confirmed requirement must contain an exact evidence
     quotation copied from the client's request.

2. Identify unclear requirements.
   - Include statements that are ambiguous or lack sufficient detail.
   - Provide supporting evidence from the original request.

3. Identify missing information.
   - Include important details needed before development can begin.
   - Do not treat missing information as confirmed.

4. Generate clarification questions.
   - Questions must address important uncertainties or missing details.
   - Set priority to High, Medium or Low.
   - Explain why each question matters.

5. Generate a structured project brief.
   - Include objective, target users, scope, assumptions,
     constraints and success criteria.
   - Do not invent confirmed facts.
   - Put unknown information in assumptions as items requiring confirmation.

6. Generate a practical list of project deliverables.

IMPORTANT RULES:
- Never invent client requirements.
- Never present assumptions as confirmed requirements.
- Keep the output specific to the submitted request.
- Evidence must be copied exactly from the original request.
- If information is unavailable, identify it as missing.

Return only data matching the required response schema.
"""

    # Retry temporary Gemini service errors.
    response = None

    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=AnalysisResponse,
                    temperature=0.2
                )
            )
            break

        except errors.APIError as exc:
            status = getattr(exc, "code", None)

            if status not in (429, 500, 502, 503, 504):
                raise

            if attempt == 2:
                raise RuntimeError(
                    f"Gemini is temporarily unavailable after 3 attempts: {exc}"
                ) from exc

            wait_time = 2 ** (attempt + 1)
            print(
                f"Gemini temporary error ({status}). "
                f"Retrying in {wait_time} seconds..."
            )
            time.sleep(wait_time)

    if response is None or response.parsed is None:
        raise ValueError("Gemini returned an invalid structured response.")

    result = response.parsed

    # Verify that evidence actually exists in the original request.
    result.requirements.confirmed = [
        item for item in result.requirements.confirmed
        if item.evidence.strip() in description
    ]

    result.requirements.unclear = [
        item for item in result.requirements.unclear
        if item.evidence.strip() in description
    ]

    return result
