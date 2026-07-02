import base64
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import TypedDict


class CertificateInput(TypedDict):
    filename: str
    content_type: str | None
    file_bytes: bytes


class CertificateItemResult(TypedDict):
    fileName: str
    status: str
    score: int
    credentialId: str | None
    verificationUrl: str | None
    provider: str
    providerTier: str
    notes: list[str]


class CertificateAgentResult(TypedDict):
    score: float
    totalScore: int
    certificates: list[CertificateItemResult]
    summary: str


SUPPORTED_MIME_TYPES = {
    "application/pdf",
    "application/octet-stream",
    "image/png",
    "image/jpeg",
    "image/jpg",
}
SUPPORTED_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg"}

TIER_1 = {"aws", "google", "microsoft", "iit", "iits", "stanford"}
TIER_2 = {"coursera", "edx", "nptel"}
TIER_3 = {"udemy", "unknown"}


def _is_supported_file(filename: str, content_type: str | None) -> bool:
    ext = os.path.splitext(filename or "")[1].lower()
    if ext in SUPPORTED_EXTENSIONS:
        return True
    if content_type and content_type.lower() in SUPPORTED_MIME_TYPES:
        return True
    return False


def _resolve_mime_type(filename: str, content_type: str | None) -> str:
    mime = (content_type or "").lower()
    if mime in {"image/png", "image/jpeg", "image/jpg", "application/pdf"}:
        return "image/jpeg" if mime == "image/jpg" else mime

    ext = os.path.splitext(filename or "")[1].lower()
    if ext == ".png":
        return "image/png"
    if ext in {".jpg", ".jpeg"}:
        return "image/jpeg"
    if ext == ".pdf":
        return "application/pdf"
    return "application/octet-stream"


def _extract_json_object(raw_text: str) -> dict:
    raw_text = raw_text.strip()
    try:
        return json.loads(raw_text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw_text, re.S)
        if not match:
            raise ValueError("LLM did not return JSON output")
        return json.loads(match.group(0))


def _extract_text_from_responses_body(body: dict) -> str:
    if isinstance(body.get("output_text"), str) and body["output_text"].strip():
        return body["output_text"].strip()

    parts: list[str] = []
    for item in body.get("output", []):
        for content in item.get("content", []):
            if content.get("type") == "output_text":
                text = content.get("text", "")
                if isinstance(text, str) and text.strip():
                    parts.append(text.strip())
    joined = "\n".join(parts).strip()
    if not joined:
        raise ValueError("LLM returned empty response")
    return joined


def _call_openai_file_analysis(file_bytes: bytes, filename: str, mime_type: str) -> dict:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY is not configured")

    model = os.getenv("OPENAI_MODEL", "gpt-4.1-mini")
    file_data_url = f"data:{mime_type};base64,{base64.b64encode(file_bytes).decode('ascii')}"

    instructions = (
        "Analyze one uploaded certificate file and return STRICT JSON only with this exact shape:\n"
        "{\n"
        '  "verification_status": "VERIFIED" | "NOT VERIFIED",\n'
        '  "credential_id": string | null,\n'
        '  "verification_url": string | null,\n'
        '  "provider": string,\n'
        '  "provider_tier": "TIER_1" | "TIER_2" | "TIER_3" | "UNKNOWN",\n'
        '  "reason": string\n'
        "}\n\n"
        "Verification rules:\n"
        "- VERIFIED only when a unique credential ID or verification URL is present in the certificate.\n"
        "- If neither exists, mark NOT VERIFIED.\n"
        "- Do not invent details.\n\n"
        "Tier rules:\n"
        "- TIER_1: AWS, Google, Microsoft, IITs, Stanford\n"
        "- TIER_2: Coursera, edX, NPTEL\n"
        "- TIER_3: Udemy, unknown providers\n"
        "- If uncertain, use UNKNOWN."
    )

    payload = {
        "model": model,
        "input": [
            {
                "role": "user",
                "content": [
                    {"type": "input_text", "text": instructions},
                    {
                        "type": "input_file",
                        "filename": filename or "certificate",
                        "file_data": file_data_url,
                    },
                ],
            }
        ],
    }

    req = urllib.request.Request(
        "https://api.openai.com/v1/responses",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "content-type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=70) as response:
            body = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        error_text = exc.read().decode("utf-8", errors="ignore")
        raise ValueError(f"LLM API call failed: {error_text}") from exc
    except urllib.error.URLError as exc:
        raise ValueError(f"LLM API unreachable: {exc.reason}") from exc

    parsed = _extract_json_object(_extract_text_from_responses_body(body))
    return parsed


def _normalize_tier(provider: str, tier: str) -> str:
    tier_up = (tier or "").strip().upper()
    if tier_up in {"TIER_1", "TIER_2", "TIER_3"}:
        return tier_up

    provider_lower = (provider or "").strip().lower()
    if any(k in provider_lower for k in TIER_1):
        return "TIER_1"
    if any(k in provider_lower for k in TIER_2):
        return "TIER_2"
    if any(k in provider_lower for k in TIER_3):
        return "TIER_3"
    return "UNKNOWN"


def _validate_credential_id(credential_id: str | None) -> str | None:
    cid = (credential_id or "").strip()
    if not cid:
        return None
    if len(cid) < 6 or len(cid) > 120:
        return None
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9\-_.:/]{5,119}", cid):
        return None
    if not (re.search(r"\d", cid) or re.search(r"[-_/]", cid)):
        return None
    if cid.lower() in {"credential id", "certificate id", "id", "verification code"}:
        return None
    return cid


def _validate_verification_url(url: str | None) -> str | None:
    if not url:
        return None
    cleaned = url.strip()
    try:
        parsed = urllib.parse.urlparse(cleaned)
    except ValueError:
        return None
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        return None
    return cleaned


def _tier_score(tier: str) -> int:
    if tier == "TIER_1":
        return 5
    if tier == "TIER_2":
        return 3
    if tier == "TIER_3":
        return 1
    return 0


def analyze_certificates(certificate_files: list[CertificateInput]) -> CertificateAgentResult:
    if not certificate_files:
        raise ValueError("At least one certificate file is required")

    results: list[CertificateItemResult] = []
    score_values: list[int] = []

    for cert in certificate_files:
        filename = cert["filename"] or "unknown_file"
        content_type = cert.get("content_type")
        file_bytes = cert["file_bytes"]

        if not _is_supported_file(filename, content_type):
            results.append(
                {
                    "fileName": filename,
                    "status": "NOT VERIFIED",
                    "score": 0,
                    "credentialId": None,
                    "verificationUrl": None,
                    "provider": "Unknown",
                    "providerTier": "UNKNOWN",
                    "notes": ["Unsupported file type. Allowed: .png, .jpg, .jpeg, .pdf"],
                }
            )
            score_values.append(0)
            continue

        try:
            ai_result = _call_openai_file_analysis(
                file_bytes=file_bytes,
                filename=filename,
                mime_type=_resolve_mime_type(filename, content_type),
            )
        except Exception as exc:
            results.append(
                {
                    "fileName": filename,
                    "status": "NOT VERIFIED",
                    "score": 0,
                    "credentialId": None,
                    "verificationUrl": None,
                    "provider": "Unknown",
                    "providerTier": "UNKNOWN",
                    "notes": [f"OpenAI analysis failed: {exc}"],
                }
            )
            score_values.append(0)
            continue

        provider = str(ai_result.get("provider") or "Unknown").strip() or "Unknown"
        provider_tier = _normalize_tier(provider, str(ai_result.get("provider_tier") or "").strip())
        reason = str(ai_result.get("reason") or "").strip()

        valid_credential_id = _validate_credential_id(ai_result.get("credential_id"))
        valid_verification_url = _validate_verification_url(ai_result.get("verification_url"))

        # Strict guardrail: no valid credential/link => no verification and zero score.
        has_verification_proof = bool(valid_credential_id or valid_verification_url)
        status = "VERIFIED" if has_verification_proof else "NOT VERIFIED"
        score = _tier_score(provider_tier) if status == "VERIFIED" else 0

        notes: list[str] = []
        if not has_verification_proof:
            notes.append("No valid credential ID or verification URL found. Score set to 0.")
        if reason:
            notes.append(reason)
        if status == "VERIFIED" and score == 0:
            notes.append("Provider tier could not be mapped to a scoring tier.")

        results.append(
            {
                "fileName": filename,
                "status": status,
                "score": score,
                "credentialId": valid_credential_id,
                "verificationUrl": valid_verification_url,
                "provider": provider,
                "providerTier": provider_tier,
                "notes": notes,
            }
        )
        score_values.append(score)

    total_score = sum(score_values)
    avg_score = round(total_score / len(score_values), 2) if score_values else 0.0
    verified_count = sum(1 for item in results if item["status"] == "VERIFIED")
    summary = (
        f"Processed {len(results)} certificate(s); {verified_count} verified and "
        f"{len(results) - verified_count} not verified. Total score is {total_score}; "
        f"average score is {avg_score}."
    )

    return {
        "score": avg_score,
        "totalScore": total_score,
        "certificates": results,
        "summary": summary,
    }
