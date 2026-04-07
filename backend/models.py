# backend/models.py
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON, func
from sqlalchemy.orm import relationship
from datetime import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String)  # 'patient', 'clinician', 'researcher'
    created_at = Column(DateTime, default=datetime.utcnow)

    patient_profile = relationship("PatientProfile", back_populates="user", uselist=False)
    journal_entries = relationship("JournalEntry", back_populates="user")

class PatientProfile(Base):
    __tablename__ = "patient_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    dob = Column(DateTime)
    gender = Column(String)
    medical_history = Column(Text)  # JSON or text summary
    
    # New Profile Info
    name = Column(String, nullable=True)
    age = Column(Integer, nullable=True)
    height = Column(Float, nullable=True)
    weight = Column(Float, nullable=True)
    medical_conditions = Column(Text, nullable=True)
    medications = Column(Text, nullable=True)
    sleep_hours = Column(Float, nullable=True)
    exercise_frequency = Column(String, nullable=True)
    substance_use = Column(String, nullable=True)
    diet = Column(String, nullable=True)
    
    user = relationship("User", back_populates="patient_profile")

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Input Data
    text_content = Column(Text, nullable=True)
    audio_path = Column(String, nullable=True)  # Path to stored audio file
    video_path = Column(String, nullable=True)  # Path to stored video file
    
    # Relationships
    user = relationship("User", back_populates="journal_entries")
    analysis_result = relationship("AnalysisResult", back_populates="entry", uselist=False)

class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    entry_id = Column(Integer, ForeignKey("journal_entries.id"))
    
    # Fusion Scores
    depression_score = Column(Float, default=0.0)
    anxiety_score = Column(Float, default=0.0)
    bipolar_score = Column(Float, default=0.0)
    stress_score = Column(Float, default=0.0)
    trauma_score = Column(Float, default=0.0)
    
    # Raw Emotion Data (JSON for flexibility)
    # Stores: { "happy": 0.1, "sad": 0.8, "neutral": 0.1, ... }
    text_emotions = Column(JSON, nullable=True)
    audio_emotions = Column(JSON, nullable=True)
    video_emotions = Column(JSON, nullable=True)
    
    # Overall Assessment
    summary_notes = Column(Text)
    alert_level = Column(String)  # 'Normal', 'Warning', 'Critical'
    
    entry = relationship("JournalEntry", back_populates="analysis_result")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action = Column(String) # LOGIN, VIEW_RECORD, SUBMIT_ENTRY, EXPORT
    resource_type = Column(String) # Journal, PatientProfile
    resource_id = Column(Integer, nullable=True)
    details = Column(String, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")

class PHQ9Result(Base):
    __tablename__ = "phq9_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.utcnow)

    # 9 question scores (0-3 each)
    q1 = Column(Integer, default=0)
    q2 = Column(Integer, default=0)
    q3 = Column(Integer, default=0)
    q4 = Column(Integer, default=0)
    q5 = Column(Integer, default=0)
    q6 = Column(Integer, default=0)
    q7 = Column(Integer, default=0)
    q8 = Column(Integer, default=0)
    q9 = Column(Integer, default=0)

    total_score = Column(Integer, default=0)  # 0-27
    severity = Column(String)  # None-Minimal, Mild, Moderate, Moderately Severe, Severe

    user = relationship("User")
