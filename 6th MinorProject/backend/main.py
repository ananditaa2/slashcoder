from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routes import router as analyze_router

load_dotenv()

app = FastAPI(title="Placement Readiness Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> dict:
    return {"message": "Placement Readiness Python backend is running"}


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "message": "Server is healthy"}


app.include_router(analyze_router, prefix="/analyze", tags=["analyze"])
