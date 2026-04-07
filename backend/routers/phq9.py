# backend/routers/phq9.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from .. import models, deps, database

router = APIRouter(prefix="/phq9", tags=["PHQ-9 Screening"])

class PHQ9Submit(BaseModel):
    q1: int; q2: int; q3: int
    q4: int; q5: int; q6: int
    q7: int; q8: int; q9: int
    total_score: int
    severity: str

class PHQ9Response(BaseModel):
    id: int
    total_score: int
    severity: str
    timestamp: datetime
    class Config:
        from_attributes = True

@router.post("/submit")
def submit_phq9(
    data: PHQ9Submit,
    current_user: models.User = Depends(deps.get_current_user),
    db: Session = Depends(database.get_db)
):
    # Validate score bounds
    answers = [data.q1, data.q2, data.q3, data.q4, data.q5, data.q6, data.q7, data.q8, data.q9]
    if any(a < 0 or a > 3 for a in answers):
        raise HTTPException(status_code=400, detail="Each answer must be between 0 and 3")

    db_entry = models.PHQ9Result(
        user_id=current_user.id,
        q1=data.q1, q2=data.q2, q3=data.q3,
        q4=data.q4, q5=data.q5, q6=data.q6,
        q7=data.q7, q8=data.q8, q9=data.q9,
        total_score=data.total_score,
        severity=data.severity
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return {"status": "saved", "total_score": data.total_score, "severity": data.severity}

@router.get("/history")
def get_phq9_history(
    current_user: models.User = Depends(deps.get_current_user),
    db: Session = Depends(database.get_db)
):
    results = db.query(models.PHQ9Result).filter(
        models.PHQ9Result.user_id == current_user.id
    ).order_by(models.PHQ9Result.timestamp.desc()).limit(10).all()
    return [{"id": r.id, "total_score": r.total_score, "severity": r.severity, "timestamp": r.timestamp} for r in results]
