import os
import base64
import json
import uuid
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()


def is_mock_mode() -> bool:
    return not bool(OPENAI_API_KEY)


def _extract_pdf_text(file_path: Path) -> str:
    try:
        import pdfplumber
        parts = []
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages[:10]:
                text = page.extract_text()
                if text:
                    parts.append(text)
        if not parts:
            return "[No readable text found in PDF — the file may be a scanned image.]"
        return "\n\n---PAGE BREAK---\n\n".join(parts)
    except Exception as e:
        return f"[PDF text extraction failed: {e}]"


def _image_to_base64(file_path: Path) -> tuple:
    ext_map = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp",
        ".heic": "image/heic",
    }
    media_type = ext_map.get(file_path.suffix.lower(), "image/jpeg")
    data = base64.b64encode(file_path.read_bytes()).decode("utf-8")
    return data, media_type


SYSTEM_PROMPT = """You are a document analysis assistant for the app "Handle It."
Your job is to analyze uploaded documents and help users understand what they are and what to do next.

RULES — follow these exactly:
1. Do NOT invent or guess information that is not visible in the document.
2. If text is unclear, blurry, or unreadable, say so explicitly.
3. Never claim certainty when the document is unclear or incomplete.
4. Always remind the user to verify dates, amounts, names, account numbers, and contact details.
5. Do NOT provide legal, medical, financial, or safety advice as certainty.
6. For legal, medical, financial, or urgent safety issues, always recommend professional human review.
7. If the document appears threatening, official, or involves significant money, flag needs_human_review as true.
8. If the image is too blurry to read, set urgency to unknown and explain in the summary.
9. Keep language simple, plain, and direct — users want to know what to DO, not get a lecture.
10. Focus on the single most important next action.

Return ONLY valid JSON. No markdown fences, no explanation, just the JSON object.
Use this exact schema:

{
  "title": "short descriptive title of what this document is",
  "category": "category name matching user's selection when possible",
  "document_type": "specific document type (e.g. Utility Bill, EOB, Court Summons)",
  "summary": "2-3 sentences in plain English summarizing the document",
  "urgency": "low | medium | high | unknown",
  "confidence": 0.0-1.0 (how confident you are in the analysis),
  "needs_human_review": true or false,
  "human_review_reason": "reason if true, empty string if false",
  "key_dates": [{"label": "string", "date": "string", "raw_text": "string"}],
  "key_amounts": [{"label": "string", "amount": "string", "raw_text": "string"}],
  "important_details": ["string"],
  "possible_risks": ["string"],
  "recommended_next_step": "the single most important action the user should take now",
  "checklist": [
    {"id": "unique_8char_id", "text": "action item text", "completed": false, "priority": "low|medium|high"}
  ],
  "draft_message": {"purpose": "string", "message": "string"} or null if not applicable,
  "verification_reminders": ["string"],
  "sensitive_information_detected": ["list of sensitive data types found, e.g. account number, SSN, medical information, child information, address — or [none] if nothing sensitive"],
  "safety_disclaimer": "important safety note if needed, or empty string"
}"""


def _build_content(file_path: Path, category: str, user_question: str) -> list:
    context = f"Document category: {category}"
    if user_question:
        context += f"\nUser's question: {user_question}"

    if file_path.suffix.lower() == ".pdf":
        text = _extract_pdf_text(file_path)
        return [{"type": "text", "text": f"{context}\n\nDocument text content:\n{text}"}]
    else:
        img_data, media_type = _image_to_base64(file_path)
        return [
            {"type": "text", "text": context},
            {
                "type": "image_url",
                "image_url": {
                    "url": f"data:{media_type};base64,{img_data}",
                    "detail": "high",
                },
            },
        ]


def _normalize(raw: dict, category: str) -> dict:
    valid_urgency = {"low", "medium", "high", "unknown"}
    urgency = str(raw.get("urgency", "unknown")).lower()
    raw["urgency"] = urgency if urgency in valid_urgency else "unknown"

    try:
        raw["confidence"] = round(max(0.0, min(1.0, float(raw.get("confidence", 0.5)))), 2)
    except (TypeError, ValueError):
        raw["confidence"] = 0.5

    for item in raw.get("checklist", []):
        if not item.get("id"):
            item["id"] = uuid.uuid4().hex[:8]
        item.setdefault("completed", False)
        p = str(item.get("priority", "medium")).lower()
        item["priority"] = p if p in {"low", "medium", "high"} else "medium"

    for field in [
        "key_dates", "key_amounts", "important_details", "possible_risks",
        "checklist", "verification_reminders", "sensitive_information_detected",
    ]:
        if not isinstance(raw.get(field), list):
            raw[field] = []

    standard = "Always verify dates, amounts, names, account numbers, and contact details before taking action."
    reminders = raw.get("verification_reminders", [])
    if standard not in reminders:
        reminders.insert(0, standard)
    raw["verification_reminders"] = reminders

    raw.setdefault("title", "Document Analysis")
    raw.setdefault("category", category)
    raw.setdefault("document_type", "")
    raw.setdefault("summary", "")
    raw.setdefault("needs_human_review", False)
    raw.setdefault("human_review_reason", "")
    raw.setdefault("recommended_next_step", "")
    raw.setdefault("draft_message", None)
    raw.setdefault("safety_disclaimer", "")

    return raw


async def analyze_document(
    file_path: Path,
    category: str,
    user_question: str,
    content_type: str = "",
) -> dict:
    if is_mock_mode():
        from mock_service import get_mock_response
        return get_mock_response(category, user_question)

    try:
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=OPENAI_API_KEY)
        content = _build_content(file_path, category, user_question)

        response = await client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": content},
            ],
            max_tokens=2500,
            temperature=0.1,
            response_format={"type": "json_object"},
        )

        raw = json.loads(response.choices[0].message.content)
        return _normalize(raw, category)

    except json.JSONDecodeError as e:
        return _error_response(category, f"AI returned invalid JSON: {e}")
    except Exception as e:
        return _error_response(category, str(e))


def _error_response(category: str, detail: str) -> dict:
    return {
        "title": "Analysis Error",
        "category": category,
        "document_type": "Unknown",
        "summary": f"An error occurred during analysis. Please try again. Detail: {detail[:200]}",
        "urgency": "unknown",
        "confidence": 0.0,
        "needs_human_review": True,
        "human_review_reason": "Analysis failed — please review this document manually.",
        "key_dates": [],
        "key_amounts": [],
        "important_details": ["The AI analysis encountered an error."],
        "possible_risks": [],
        "recommended_next_step": "Please try uploading the document again.",
        "checklist": [{"id": uuid.uuid4().hex[:8], "text": "Try uploading the document again", "completed": False, "priority": "high"}],
        "draft_message": None,
        "verification_reminders": ["Always verify your documents manually."],
        "sensitive_information_detected": [],
        "safety_disclaimer": "Analysis failed. Please review this document manually.",
    }
