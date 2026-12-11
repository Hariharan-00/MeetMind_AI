
from google import genai
from google.genai import types

from app.config import settings
from app.schemas import MeetingAnalysis


def analyze_meeting_transcript(transcript: str) -> dict:
    if not settings.GEMINI_API_KEY:
        raise ValueError("Gemini API key is not configured")

    client = genai.Client(
        api_key=settings.GEMINI_API_KEY
    )

    prompt = f"""
You are MeetMind AI, a professional meeting analysis assistant.

Analyze the meeting transcript below.

Return the following information:
1. A concise meeting summary.
2. Important key discussion points.
3. Decisions explicitly made during the meeting.
4. Action items with task, assignee and deadline.
5. The next meeting date or time, if mentioned.

IMPORTANT RULES:
- Do not invent names, dates, deadlines or decisions.
- Do not assume who owns a task.
- If an assignee is not mentioned, return null.
- If a deadline is not mentioned, return null.
- If the next meeting is not mentioned, return null.
- Only include genuine action items, not general discussion.
- Keep the summary clear and professional.
- Do not add information that is not in the transcript.

MEETING TRANSCRIPT:

{transcript}
"""

    response = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=MeetingAnalysis,
            max_output_tokens=2048
        )
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response")

    analysis = MeetingAnalysis.model_validate_json(
        response.text
    )

    return analysis.model_dump()
