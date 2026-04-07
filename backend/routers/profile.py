from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import models, schemas, database, deps

router = APIRouter(
    prefix="/profile",
    tags=["User Profile"]
)

@router.get("/me", response_model=schemas.PatientProfileResponse)
def get_my_profile(current_user: models.User = Depends(deps.get_current_user), db: Session = Depends(database.get_db)):
    profile = db.query(models.PatientProfile).filter(models.PatientProfile.user_id == current_user.id).first()
    if not profile:
        # Auto-create profile if one does not exist to avoid 404s
        profile = models.PatientProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile

@router.put("/me", response_model=schemas.PatientProfileResponse)
def update_my_profile(profile_data: schemas.PatientProfileUpdate, current_user: models.User = Depends(deps.get_current_user), db: Session = Depends(database.get_db)):
    profile = db.query(models.PatientProfile).filter(models.PatientProfile.user_id == current_user.id).first()
    
    if not profile:
        profile = models.PatientProfile(user_id=current_user.id)
        db.add(profile)
        
    for key, value in profile_data.model_dump(exclude_unset=True).items():
        setattr(profile, key, value)
        
    db.commit()
    db.refresh(profile)
    return profile
