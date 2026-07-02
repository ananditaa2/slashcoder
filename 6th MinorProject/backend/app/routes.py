from fastapi import APIRouter, Body, File, HTTPException, UploadFile

from app.agents.Academic_agent import analyze_cgpa_marksheets
from app.agents.certificate_agent import analyze_certificates
from app.agents.github_agent import analyze_github_profile
from app.agents.resume_agent import analyze_resume_pdf

router = APIRouter()


@router.post("/cgpa")
async def analyze_cgpa(marksheetFile: list[UploadFile] = File(...)) -> dict:
    if not marksheetFile:
        raise HTTPException(status_code=400, detail="At least one marksheetFile is required")

    pdf_files: list[bytes] = []
    for file in marksheetFile:
        if file.content_type not in {"application/pdf", "application/octet-stream"}:
            raise HTTPException(status_code=400, detail="All marksheetFile uploads must be PDFs")
        file_bytes = await file.read()
        if not file_bytes:
            raise HTTPException(status_code=400, detail="One of the uploaded marksheet files is empty")
        pdf_files.append(file_bytes)

    try:
        return analyze_cgpa_marksheets(pdf_files)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to process marksheet")


@router.post("/certifications")
async def analyze_certifications(certFiles: list[UploadFile] = File(...)) -> dict:
    if not certFiles:
        raise HTTPException(status_code=400, detail="At least one certFiles upload is required")

    certificate_inputs: list[dict] = []
    for file in certFiles:
        file_bytes = await file.read()
        if not file_bytes:
            raise HTTPException(status_code=400, detail=f"Uploaded file is empty: {file.filename}")
        certificate_inputs.append(
            {
                "filename": file.filename or "unknown_file",
                "content_type": file.content_type,
                "file_bytes": file_bytes,
            }
        )

    try:
        return analyze_certificates(certificate_inputs)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to process certificates")


@router.post("/resume")
async def analyze_resume(resumeFile: UploadFile = File(...)) -> dict:
    if not resumeFile:
        raise HTTPException(status_code=400, detail="resumeFile is required")

    if resumeFile.content_type not in {"application/pdf", "application/octet-stream"}:
        raise HTTPException(status_code=400, detail="resumeFile must be a PDF")

    file_bytes = await resumeFile.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded resume file is empty")

    try:
        return analyze_resume_pdf(file_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to process resume")


@router.post("/github")
async def analyze_github(payload: dict = Body(...)) -> dict:
    github_username = str(payload.get("githubUsername") or "").strip()
    if not github_username:
        raise HTTPException(status_code=400, detail="githubUsername is required")

    try:
        return analyze_github_profile(github_username)
    except ValueError as exc:
        message = str(exc)
        if "not found" in message.lower():
            raise HTTPException(status_code=404, detail=message) from exc
        if "rate limit" in message.lower():
            raise HTTPException(status_code=429, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to process GitHub profile")
