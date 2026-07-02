# PlacementScore Backend

This backend was merged from the provided `PlacementScore (2).zip` file and wired into the current frontend.

## What it provides

- `POST /analyze/cgpa`
- `POST /analyze/certifications`
- `POST /analyze/resume`
- `POST /analyze/github`
- `GET /`
- `GET /health`

## Setup

1. Create a virtual environment inside `backend/`:

```powershell
cd backend
python -m venv .venv
```

2. Activate it:

```powershell
.venv\\Scripts\\Activate.ps1
```

3. Install dependencies:

```powershell
pip install -r requirements.txt
```

4. Create `.env` from `.env.example` and add your own OpenAI key:

```powershell
Copy-Item .env.example .env
```

5. Start the backend:

```powershell
uvicorn main:app --reload --port 8000
```

## Important

- The original zip included a real `.env` with an API key. That secret was intentionally not copied into this project.
- OCR-based flows may require local system tools like Tesseract and Poppler to be installed and available on PATH.
