
import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas import AnalysisRequest, AnalysisResponse
from analyzer import analyze_project

app = FastAPI(
    title="BriefReady API",
    description="AI-powered Project Brief Analysis Platform",
    version="1.0.0"
)

# Frontend origins allowed to access the API
allowed_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

# Add deployed frontend URL through an environment variable
frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "BriefReady API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "BriefReady Backend"
    }


@app.post("/analyze", response_model=AnalysisResponse)
def analyze(request: AnalysisRequest):
    try:
        result = analyze_project(request.description)
        return result

    except Exception as error:
        print("Analysis error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Project analysis failed. Please try again."
        )
