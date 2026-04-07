# backend/schemas.py
from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- User Schemas ---
class UserBase(BaseModel):
    email: str
    role: str = "patient"

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

# --- Profile Schemas ---
class PatientProfileBase(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    medical_conditions: Optional[str] = None
    medications: Optional[str] = None
    sleep_hours: Optional[float] = None
    exercise_frequency: Optional[str] = None
    substance_use: Optional[str] = None
    diet: Optional[str] = None

class PatientProfileUpdate(PatientProfileBase):
    pass

class PatientProfileResponse(PatientProfileBase):
    id: int
    user_id: int
    dob: Optional[datetime] = None
    gender: Optional[str] = None
    medical_history: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str = "patient"

class TokenData(BaseModel):
    email: Optional[str] = None

# --- Journal/Entry Schemas ---
class JournalEntryCreate(BaseModel):
    text_content: Optional[str] = None
    # Audio/Video paths are handled via file upload, but metadata might be sent here

class AnalysisResultResponse(BaseModel):
    id: int
    depression_score: float
    anxiety_score: float
    bipolar_score: float
    stress_score: float
    trauma_score: float
    
    # Raw emotions
    text_emotions: Optional[Dict[str, float]]
    audio_emotions: Optional[Dict[str, float]]
    video_emotions: Optional[Dict[str, float]]
    
    summary_notes: Optional[str]
    alert_level: str
    
    model_config = ConfigDict(from_attributes=True)

class JournalEntryResponse(BaseModel):
    id: int
    timestamp: datetime
    text_content: Optional[str]
    analysis_result: Optional[AnalysisResultResponse] = None
    
    model_config = ConfigDict(from_attributes=True)
