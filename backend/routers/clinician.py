# backend/routers/clinician.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from .. import crud, models, schemas, database, deps

router = APIRouter(
    prefix="/clinician",
    tags=["Clinician Dashboard"]
)

@router.get("/patients")
def get_all_patients(
    current_clinician: models.User = Depends(deps.get_current_clinician),
    db: Session = Depends(database.get_db)
):
    """
    Returns a list of all patients with their latest analysis summary.
    """
    # 1. Get all users with role 'patient'
    patients = db.query(models.User).filter(models.User.role == "patient").all()
    
    patient_summaries = []
    
    for p in patients:
        profile = db.query(models.PatientProfile).filter(models.PatientProfile.user_id == p.id).first()
        
        # 2. Get latest journal entry for each
        latest_entry = db.query(models.JournalEntry)\
            .filter(models.JournalEntry.user_id == p.id)\
            .order_by(models.JournalEntry.timestamp.desc())\
            .first()
            
        summary = {
            "id": p.id,
            "email": p.email,
            "name": profile.name if profile and profile.name else p.email.split("@")[0],
            "last_active": latest_entry.timestamp if latest_entry else p.created_at,
            "profile": {
                "age": profile.age if profile else None,
                "height": profile.height if profile else None,
                "weight": profile.weight if profile else None,
                "medical_conditions": profile.medical_conditions if profile else None,
                "medications": profile.medications if profile else None,
                "sleep_hours": profile.sleep_hours if profile else None,
                "exercise_frequency": profile.exercise_frequency if profile else None,
                "substance_use": profile.substance_use if profile else None,
                "diet": profile.diet if profile else None,
            },
            "risk_scores": {
                "depression": 0.0,
                "anxiety": 0.0,
                "stress": 0.0,
                "trauma": 0.0
            },
            "alert_level": "Normal"
        }
        
        if latest_entry and latest_entry.analysis_result:
            res = latest_entry.analysis_result
            summary["risk_scores"] = {
                "depression": res.depression_score,
                "anxiety": res.anxiety_score,
                "stress": res.stress_score,
                "trauma": res.trauma_score
            }
            summary["alert_level"] = res.alert_level
            
        patient_summaries.append(summary)
        
    return patient_summaries
