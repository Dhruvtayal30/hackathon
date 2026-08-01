from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.database import get_db
from app.ai_service import analyze_complaint, find_duplicate
from app.schemas import ComplaintRequest


app = FastAPI(
    title="Civic Bloom AI Service",
    version="1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health_check():
    return {
        "status": "AI service running"
    }


@app.post("/analyze")
def analyze(
    request: ComplaintRequest,
    db: Session = Depends(get_db)
):

    return analyze_complaint(
        db=db,
        complaint_text=request.complaint,
        latitude=request.latitude,
        longitude=request.longitude
    )


@app.post("/duplicates")
def duplicates(
    request: ComplaintRequest,
    db: Session = Depends(get_db)
):
    category = request.category
    return find_duplicate(
        db=db,
        complaint_text=request.complaint,
        latitude=request.latitude,
        longitude=request.longitude,
        category=category
    )
