import io
import json
import os
import re
import urllib.error
import urllib.request
from typing import TypedDict

import pdfplumber
import pytesseract
from pdf2image import convert_from_bytes


class AtsResult(TypedDict):
    score: int
    issues: list[str]


class SdeResult(TypedDict):
    score: int
    strengths: list[str]
    weaknesses: list[str]
    summary: str


class OverallResult(TypedDict):
    score: int
    verdict: str


class ResumeAgentResult(TypedDict):
    ats: AtsResult
    sde: SdeResult
    overall: OverallResult
    suggestions: list[str]
    topImprovements: list[str]


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _extract_text_from_pdf(pdf_bytes: bytes) -> str:
    text_parts: list[str] = []
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            text_parts.append(page.extract_text() or "")
    return "\n".join(text_parts).strip()


def _extract_text_with_ocr(pdf_bytes: bytes, max_pages: int = 2) -> str:
    images = convert_from_bytes(pdf_bytes, dpi=260, first_page=1, last_page=max_pages)
    parts: list[str] = []
    for image in images:
        parts.append(pytesseract.image_to_string(image))
    return "\n".join(parts).strip()


def _extract_resume_text(pdf_bytes: bytes) -> tuple[str, str]:
    text = ""
    try:
        text = _extract_text_from_pdf(pdf_bytes)
    except Exception:
        text = ""

    if len(_normalize_text(text)) >= 260:
        return text, "pdf-parse"

    ocr_text = _extract_text_with_ocr(pdf_bytes, max_pages=2)
    merged = f"{text}\n{ocr_text}".strip()
    if not _normalize_text(merged):
        raise ValueError("Unable to extract resume text from PDF")
    return merged, "ocr-fallback"


def _extract_json_object(raw_text: str) -> dict:
    raw_text = raw_text.strip()
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw_text, re.S)
        if not match:
            raise ValueError("LLM did not return JSON output")
        return json.loads(match.group(0))


def _call_openai(prompt: str, max_tokens: int = 800) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    payload = {
        "model": model,
        "temperature": 0,
        "max_tokens": max_tokens,
        "messages": [{"role": "user", "content": prompt}],
        "response_format": {"type": "json_object"},
    }

    req = urllib.request.Request(
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "content-type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=55) as response:
            body = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        error_text = exc.read().decode("utf-8", errors="ignore")
        raise ValueError(f"LLM API call failed: {error_text}") from exc
    except urllib.error.URLError as exc:
        raise ValueError(f"LLM API unreachable: {exc.reason}") from exc

    output = body.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
    if not output:
        raise ValueError("LLM returned empty response")
    return _extract_json_object(output)


def _has_heading(text: str, headings: list[str]) -> bool:
    low = text.lower()
    return any(h in low for h in headings)


def _score_ats(text: str, extraction_mode: str) -> AtsResult:
    score = 100
    issues: list[str] = []
    low = text.lower()

    if len(_normalize_text(text)) < 180:
        score -= 70
        issues.append("Resume text could not be reliably extracted.")

    if re.search(r"\|", text) and len(re.findall(r"\|", text)) >= 6:
        score -= 15
        issues.append("Table-like formatting detected; ATS parsing may fail.")

    if re.search(r" {8,}", text):
        score -= 10
        issues.append("Potential multi-column layout detected; use single-column format.")

    required = {
        "education": ["education", "academic"],
        "skills": ["skills", "technical skills"],
        "projects": ["projects"],
        "experience": ["experience", "internship", "work experience"],
        "contact": ["contact", "email", "phone", "linkedin"],
    }
    present = sum(1 for keys in required.values() if _has_heading(low, keys))
    if present < 3:
        score -= 20
        issues.append("Missing standard section headings for ATS.")
    elif present < 5:
        score -= 8
        issues.append("Some standard section headings are missing.")

    if extraction_mode == "ocr-fallback":
        score -= 5
        issues.append("Primary parsing was weak; OCR fallback was required.")

    return {"score": max(0, min(100, round(score))), "issues": issues}


def _verdict(score: int) -> str:
    if score <= 40:
        return "Not Ready"
    if score <= 55:
        return "Needs Work"
    if score <= 70:
        return "Almost There"
    if score <= 85:
        return "Placement Ready"
    return "Highly Competitive"


def analyze_resume_pdf(pdf_bytes: bytes) -> ResumeAgentResult:
    if not pdf_bytes:
        raise ValueError("Resume PDF is required")

    text, extraction_mode = _extract_resume_text(pdf_bytes)
    ats = _score_ats(text, extraction_mode)
    unreadable = len(_normalize_text(text)) < 120

    if unreadable:
        return {
            "ats": ats,
            "sde": {
                "score": 0,
                "strengths": [],
                "weaknesses": ["Resume content is unreadable for reliable SDE evaluation."],
                "summary": "Resume is not machine-readable enough for technical review.",
            },
            "overall": {"score": 0, "verdict": "Not Ready"},
            "suggestions": [
                "Export resume as text-based PDF (not scanned image only).",
                "Use standard section headings and clean single-column layout.",
                "Ensure projects and technical details are clearly visible in text.",
            ],
            "topImprovements": [
                "Export resume as text-based PDF (not scanned image only).",
                "Use standard section headings and clean single-column layout.",
                "Ensure projects and technical details are clearly visible in text.",
            ],
        }

    prompt = (
        "You are evaluating one resume for Software Development Engineer hiring.\n"
        "Be strict and realistic. Do not hallucinate. Do not assume missing information.\n\n"
        "Score components from 0-100:\n"
        "- projects (40%)\n"
        "- skills (25%)\n"
        "- coding (15%)\n"
        "- experience (10%)\n"
        "- education (10%)\n\n"
        "Rules:\n"
        "- If no projects section or no concrete projects, cap final sde_score <= 50.\n"
        "- Penalize generic content.\n"
        "- Reward real-world backend and measurable impact.\n\n"
        "Return STRICT JSON:\n"
        "{\n"
        '  "components": {"projects": number, "skills": number, "coding": number, "experience": number, "education": number},\n'
        '  "sde_score": number,\n'
        '  "strengths": [string],\n'
        '  "weaknesses": [string],\n'
        '  "summary": string,\n'
        '  "suggestions": [string]\n'
        "}\n\n"
        f"Resume text:\n{text[:17000]}"
    )
    ai = _call_openai(prompt, max_tokens=900)

    sde_score = int(round(float(ai.get("sde_score", 0))))
    sde_score = max(0, min(100, sde_score))

    overall_score = int(round((ats["score"] * 0.4) + (sde_score * 0.6)))
    if ats["score"] < 35:
        overall_score = int(round(overall_score * 0.8))
    elif ats["score"] < 50:
        overall_score = int(round(overall_score * 0.9))
    overall_score = max(0, min(100, overall_score))

    suggestions = [str(s).strip() for s in (ai.get("suggestions") or []) if str(s).strip()]
    for issue in ats["issues"]:
        if "section" in issue.lower():
            suggestions.append("Use standard headings: Education, Skills, Projects, Experience, Contact.")
        if "column" in issue.lower() or "table" in issue.lower():
            suggestions.append("Use a single-column ATS-friendly layout and avoid tables.")
    # Preserve order and dedupe.
    seen: set[str] = set()
    dedup_suggestions: list[str] = []
    for s in suggestions:
        key = s.lower()
        if key in seen:
            continue
        seen.add(key)
        dedup_suggestions.append(s)

    return {
        "ats": ats,
        "sde": {
            "score": sde_score,
            "strengths": [str(x).strip() for x in (ai.get("strengths") or []) if str(x).strip()],
            "weaknesses": [str(x).strip() for x in (ai.get("weaknesses") or []) if str(x).strip()],
            "summary": str(ai.get("summary") or "").strip(),
        },
        "overall": {"score": overall_score, "verdict": _verdict(overall_score)},
        "suggestions": dedup_suggestions,
        "topImprovements": dedup_suggestions[:3],
    }

