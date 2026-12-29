
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from schemas import AnalysisRequest, AnalysisResponse
from analyzer import analyze_project

app = FastAPI(
    title="BriefReady API",
    description="AI-powered Project Brief Analysis Platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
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
