
import io
import json
import os
import re
import urllib.error
import urllib.request
from statistics import mean
from typing import TypedDict

import pdfplumber
import pytesseract
from pdf2image import convert_from_bytes


class SemesterResult(TypedDict):
    semester: int
    sgpa: float
    has_backlog: bool


class CgpaResult(TypedDict):
    cgpa: float
    scale: int
    score: int
    hasBacklogs: bool
    backlogCount: int
    semesters: list[SemesterResult]
    category: str
    trend: str
    summary: str


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract text from normal text-based PDFs using pdfplumber."""
    text_parts: list[str] = []
    with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
        for page in pdf.pages:
            text_parts.append(page.extract_text() or "")
    return "\n".join(text_parts).strip()


def extract_text_with_ocr(pdf_bytes: bytes) -> str:
    """OCR fallback for scanned/image-based marksheet PDFs."""
    images = convert_from_bytes(pdf_bytes, dpi=300)
    ocr_parts: list[str] = []
    for image in images:
        ocr_parts.append(pytesseract.image_to_string(image))
    return "\n".join(ocr_parts).strip()


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _extract_with_fallback(pdf_bytes: bytes) -> str:
    text = ""
    try:
        text = extract_text_from_pdf(pdf_bytes)
    except Exception:
        text = ""

    if len(_normalize_text(text)) < 180:
        ocr_text = extract_text_with_ocr(pdf_bytes)
        merged = f"{text}\n{ocr_text}".strip()
        if not _normalize_text(merged):
            raise ValueError("Could not extract text from marksheet PDF")
        return merged
    return text


def _extract_json_object(raw_text: str) -> dict:
    raw_text = raw_text.strip()
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw_text, re.S)
        if not match:
            raise ValueError("LLM did not return JSON output")
        return json.loads(match.group(0))


def _call_openai(prompt: str) -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    payload = {
        "model": model,
        "max_tokens": 300,
        "temperature": 0,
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
        with urllib.request.urlopen(req, timeout=45) as response:
            body = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        error_text = exc.read().decode("utf-8", errors="ignore")
        raise ValueError(f"LLM API call failed: {error_text}") from exc
    except urllib.error.URLError as exc:
        raise ValueError(f"LLM API unreachable: {exc.reason}") from exc

    output = (
        body.get("choices", [{}])[0]
        .get("message", {})
        .get("content", "")
        .strip()
    )
    if not output:
        raise ValueError("LLM returned empty response")
    return output


def parse_with_llm(extracted_text: str, semester_hint: int | None = None) -> SemesterResult:
    """Parse semester, SPI-as-SGPA, and active backlog status using the LLM."""
    prompt = (
        "You are given a university marksheet.\n\n"
        "Extract:\n"
        "- semester number\n"
        "- SPI (use as SGPA)\n"
        "- active backlog status\n\n"
        "Return STRICT JSON:\n"
        "{\n"
        '"semester": number,\n'
        '"sgpa": number,\n'
        '"has_active_backlog": boolean\n'
        "}\n\n"
        "Rules:\n"
        "- Use SPI as SGPA\n"
        "- has_active_backlog = true only for ACTIVE/UNCLEARED backlog in this semester\n"
        "- If backlog is mentioned as cleared/passed/resolved, set has_active_backlog=false\n"
        "- exam type backlog usually means active backlog for that marksheet\n"
        "- Ignore CPI for CGPA calculation\n\n"
        f"Marksheet text:\n{extracted_text[:14000]}"
    )

    llm_raw = _call_openai(prompt)
    parsed = _extract_json_object(llm_raw)

    semester = parsed.get("semester")
    if semester is None and semester_hint is not None:
        semester = semester_hint
    if semester is None:
        raise ValueError("LLM could not extract semester number")

    sgpa_raw = parsed.get("sgpa")
    has_backlog_raw = parsed.get("has_active_backlog")
    if has_backlog_raw is None:
        has_backlog_raw = parsed.get("has_backlog")
    if sgpa_raw is None:
        raise ValueError("LLM could not extract SPI/SGPA")

    return {
        "semester": int(semester),
        "sgpa": round(float(sgpa_raw), 2),
        "has_backlog": bool(has_backlog_raw),
    }


def _estimate_sgpa_from_credits(text: str) -> float | None:
    pairs: list[tuple[float, float]] = []

    pattern_a = re.compile(
        r"(?:credit|cr)\s*[:=\-]?\s*(\d+(?:\.\d+)?)\D{0,20}"
        r"(?:grade\s*point|gp)\s*[:=\-]?\s*(\d+(?:\.\d+)?)",
        re.I,
    )
    pattern_b = re.compile(
        r"(?:grade\s*point|gp)\s*[:=\-]?\s*(\d+(?:\.\d+)?)\D{0,20}"
        r"(?:credit|cr)\s*[:=\-]?\s*(\d+(?:\.\d+)?)",
        re.I,
    )

    for m in pattern_a.finditer(text):
        credit = float(m.group(1))
        grade_point = float(m.group(2))
        if 0 < credit <= 10 and 0 <= grade_point <= 10:
            pairs.append((credit, grade_point))

    for m in pattern_b.finditer(text):
        grade_point = float(m.group(1))
        credit = float(m.group(2))
        if 0 < credit <= 10 and 0 <= grade_point <= 10:
            pairs.append((credit, grade_point))

    if not pairs:
        return None

    total_credits = sum(c for c, _ in pairs)
    if total_credits == 0:
        return None

    weighted = sum(c * gp for c, gp in pairs)
    return round(weighted / total_credits, 2)


def _has_backlog_history(text: str) -> bool:
    if re.search(r"exam\s*type\s*[:\-]?\s*backlog", text, re.I):
        return True
    if re.search(r"\*", text):
        return True
    if re.search(r"\b(backlog|fail|failed|atkt|arrear|arrears)\b", text, re.I):
        return True
    return False


def _is_backlog_cleared(text: str) -> bool:
    return bool(
        re.search(
            r"\b(cleared|clear|resolved|passed|pass|no\s*active\s*backlog|without\s*backlog)\b",
            text,
            re.I,
        )
    )


def _detect_active_backlog_from_text(text: str) -> bool:
    if re.search(r"exam\s*type\s*[:\-]?\s*backlog", text, re.I):
        return True
    if not _has_backlog_history(text):
        return False
    if _is_backlog_cleared(text):
        return False
    return True


def calculate_cgpa(spi_values: list[float]) -> float:
    if not spi_values:
        raise ValueError("No SPI values found for CGPA calculation")
    return round(mean(spi_values), 2)


def _score_without_penalty(cgpa: float) -> int:
    if cgpa >= 8.5:
        return 95
    if cgpa >= 7.5:
        return 80
    if cgpa >= 6.5:
        return 60
    return 40


def calculate_score(cgpa: float, has_backlogs: bool) -> int:
    score = _score_without_penalty(cgpa)
    if has_backlogs:
        score -= 15
    return max(0, min(100, score))


def _calculate_trend(semester_rows: list[SemesterResult]) -> str:
    if len(semester_rows) < 2:
        return "stable"

    ordered = sorted(semester_rows, key=lambda s: s["semester"])
    delta = ordered[-1]["sgpa"] - ordered[0]["sgpa"]
    if delta > 0.2:
        return "increasing"
    if delta < -0.2:
        return "decreasing"
    return "stable"


def _build_summary(cgpa: float, score: int, has_backlogs: bool, trend: str) -> str:
    backlog_text = "with active backlogs" if has_backlogs else "without active backlogs"
    return (
        f"Academic profile is {backlog_text}; CGPA is {cgpa}/10, "
        f"placement readiness score is {score}, and semester trend is {trend}."
    )


def analyze_cgpa_marksheets(pdf_files: list[bytes]) -> CgpaResult:
    if not pdf_files:
        raise ValueError("At least one marksheet PDF is required")

    semester_rows: list[SemesterResult] = []
    has_backlog_history_any = False

    for index, pdf_bytes in enumerate(pdf_files, start=1):
        extracted_text = _extract_with_fallback(pdf_bytes)
        llm_row = parse_with_llm(extracted_text=extracted_text, semester_hint=index)

        sgpa = llm_row["sgpa"]
        if sgpa <= 0 or sgpa > 10:
            estimated = _estimate_sgpa_from_credits(extracted_text)
            if estimated is None:
                raise ValueError(f"Invalid or missing SPI for semester file #{index}")
            sgpa = estimated

        active_backlog_flag = llm_row["has_backlog"] or _detect_active_backlog_from_text(extracted_text)
        has_backlog_history_any = has_backlog_history_any or _has_backlog_history(extracted_text)
        semester_rows.append(
            {
                "semester": llm_row["semester"],
                "sgpa": round(float(sgpa), 2),
                "has_backlog": active_backlog_flag,
            }
        )

    semester_rows = sorted(semester_rows, key=lambda x: x["semester"])
    cgpa = calculate_cgpa([s["sgpa"] for s in semester_rows])
    has_backlogs = any(s["has_backlog"] for s in semester_rows)
    backlog_count = sum(1 for s in semester_rows if s["has_backlog"])
    score = calculate_score(cgpa=cgpa, has_backlogs=has_backlogs)
    trend = _calculate_trend(semester_rows)

    return {
        "cgpa": cgpa,
        "scale": 10,
        "score": score,
        "hasBacklogs": has_backlogs,
        "backlogCount": backlog_count,
        "semesters": semester_rows,
        "category": "With Backlogs" if has_backlogs else "Without Backlogs",
        "trend": trend,
        "summary": _build_summary(cgpa=cgpa, score=score, has_backlogs=has_backlogs, trend=trend)
        + (" Backlog history detected but currently cleared." if (has_backlog_history_any and not has_backlogs) else ""),
    }


def analyze_cgpa_marksheet(pdf_bytes: bytes) -> CgpaResult:
    """Backward-compatible helper for existing single-file callers."""
    return analyze_cgpa_marksheets([pdf_bytes])
