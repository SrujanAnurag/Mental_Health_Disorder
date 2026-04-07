# backend/routers/journal.py
import os
import shutil
import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from .. import crud, models, schemas, database, deps

router = APIRouter(
    prefix="/journal",
    tags=["Journal & Data Ingestion"]
)

@router.post("/entry", response_model=schemas.JournalEntryResponse)
def create_journal_entry(
    text_content: Optional[str] = Form(None),
    audio_file: Optional[UploadFile] = File(None),
    video_file: Optional[UploadFile] = File(None),
    current_user: models.User = Depends(deps.get_current_user),
    db: Session = Depends(database.get_db)
):
    try:
        # Ensure data directory exists
        os.makedirs("data/audio", exist_ok=True)
        os.makedirs("data/video", exist_ok=True)
        os.makedirs("data/reports", exist_ok=True)
        
        audio_path = None
        video_path = None
        
        # Save Audio File
        if audio_file:
            audio_filename = f"user_{current_user.id}_{audio_file.filename}"
            audio_path = f"data/audio/{audio_filename}"
            with open(audio_path, "wb") as buffer:
                shutil.copyfileobj(audio_file.file, buffer)
                
        # Save Video File
        if video_file:
            video_filename = f"user_{current_user.id}_{video_file.filename}"
            video_path = f"data/video/{video_filename}"
            with open(video_path, "wb") as buffer:
                shutil.copyfileobj(video_file.file, buffer)
        
        # Create DB Entry
        entry_create = schemas.JournalEntryCreate(text_content=text_content)
        db_entry = crud.create_journal_entry(
            db=db,
            entry=entry_create,
            user_id=current_user.id,
            audio_path=audio_path,
            video_path=video_path
        )
        
        # --- ML Analysis Trigger ---
        from ml_models.text_model import TextModel
        from ml_models.audio_model import AudioModel
        from ml_models.video_model import VideoModel
        from ml_models.fusion import FusionEngine
        
        # Initialize Models (In production, load these once at startup)
        text_model = TextModel()
        audio_model = AudioModel()
        video_model = VideoModel()
        fusion_engine = FusionEngine()
        
        # Run Predictions
        text_result = {}
        if text_content:
            try:
                text_result = text_model.predict(text_content)
            except Exception as e:
                print(f"Error in Text Model: {e}")
                text_result = {}

        audio_result = {}
        if audio_path:
            try:
                audio_result = audio_model.predict(audio_path)
            except Exception as e:
                print(f"Error in Audio Model: {e}")
                audio_result = {}

        video_result = {}
        if video_path:
            try:
                video_result = video_model.predict(video_path)
            except Exception as e:
                print(f"Error in Video Model: {e}")
                video_result = {}

        # Fetch Patient Profile for Lifestyle context
        profile_data = {}
        try:
            profile = db.query(models.PatientProfile).filter(models.PatientProfile.user_id == current_user.id).first()
            if profile:
                profile_data = {
                    "sleep_hours": profile.sleep_hours,
                    "exercise_frequency": profile.exercise_frequency,
                    "substance_use": profile.substance_use
                }
        except Exception:
            pass

        # Fusion
        try:
            final_scores = fusion_engine.fuse(text_result, audio_result, video_result, profile_data=profile_data)
        except Exception as e:
            print(f"Error in Fusion Engine: {e}")
            # Fallback
            final_scores = {
                "depression_score": 0.0, "anxiety_score": 0.0, "bipolar_score": 0.0, 
                "stress_score": 0.0, "trauma_score": 0.0, 
                "text_emotions": {}, "audio_emotions": {}, "video_emotions": {}
            }
        
        # Determine Alert Level
        alert_level = "Normal"
        if (final_scores["depression_score"] > 70 or 
            final_scores["anxiety_score"] > 70 or 
            final_scores["trauma_score"] > 70):
            alert_level = "Warning"
        if (final_scores["depression_score"] > 90 or 
            final_scores["trauma_score"] > 90):
            alert_level = "Critical"

        # --- Generate Meaningful Clinical Explanation ---
        explanation_parts = []

        dep = final_scores["depression_score"]
        anx = final_scores["anxiety_score"]
        str_ = final_scores["stress_score"]
        bip = final_scores["bipolar_score"]
        tra = final_scores["trauma_score"]

        # Score-based observations
        if dep > 70:
            explanation_parts.append(f"elevated depression indicators ({dep:.0f}%)")
        elif dep > 40:
            explanation_parts.append(f"moderate depressive signals ({dep:.0f}%)")

        if anx > 70:
            explanation_parts.append(f"high anxiety markers ({anx:.0f}%)")
        elif anx > 40:
            explanation_parts.append(f"mild anxiety present ({anx:.0f}%)")

        if str_ > 60:
            explanation_parts.append(f"significant stress levels ({str_:.0f}%)")

        if bip > 50:
            explanation_parts.append(f"possible mood variability ({bip:.0f}%)")

        if tra > 50:
            explanation_parts.append(f"trauma-related signals ({tra:.0f}%)")

        # Dominant emotion from text, audio or video
        all_emotions = {}
        for emotion_dict in [final_scores.get("text_emotions", {}), final_scores.get("audio_emotions", {}), final_scores.get("video_emotions", {})]:
            if emotion_dict:
                for k, v in emotion_dict.items():
                    all_emotions[k] = all_emotions.get(k, 0) + v
        if all_emotions:
            dominant = max(all_emotions, key=all_emotions.get)
            explanation_parts.append(f"dominant emotional tone: {dominant}")

        # Lifestyle context
        sleep_h = profile_data.get("sleep_hours")
        exercise = profile_data.get("exercise_frequency")
        substance = profile_data.get("substance_use")
        if sleep_h is not None and sleep_h < 6:
            explanation_parts.append(f"sleep deprivation noted ({sleep_h:.1f} hrs/night)")
        if exercise and "never" in exercise.lower():
            explanation_parts.append("sedentary lifestyle factor detected")
        if substance and any(w in substance.lower() for w in ["frequent", "daily", "often", "yes"]):
            explanation_parts.append("substance use flagged as risk factor")

        if explanation_parts:
            summary_text = f"Analysis detected: {', '.join(explanation_parts)}. Overall risk level: {alert_level}."
        else:
            summary_text = f"No significant risk indicators detected. Overall risk level: {alert_level}. Continue monitoring."

        # Create Analysis Entry
        db_analysis = models.AnalysisResult(
            entry_id=db_entry.id,
            depression_score=final_scores["depression_score"],
            anxiety_score=final_scores["anxiety_score"],
            bipolar_score=final_scores["bipolar_score"],
            stress_score=final_scores["stress_score"],
            trauma_score=final_scores["trauma_score"],
            
            text_emotions=final_scores["text_emotions"],
            audio_emotions=final_scores["audio_emotions"],
            video_emotions=final_scores["video_emotions"],
            
            alert_level=alert_level,
            summary_notes=summary_text
        )
        db.add(db_analysis)
        db.commit()
        db.refresh(db_entry)

        # --- Trend Detection: Check if depression has been rising for 3+ sessions ---
        try:
            recent_entries = (
                db.query(models.AnalysisResult)
                .join(models.JournalEntry, models.AnalysisResult.entry_id == models.JournalEntry.id)
                .filter(models.JournalEntry.user_id == current_user.id)
                .order_by(models.JournalEntry.timestamp.desc())
                .limit(3)
                .all()
            )
            if len(recent_entries) >= 3:
                scores = [r.depression_score for r in recent_entries]
                # scores[0] = newest (just saved), scores[2] = oldest
                if scores[0] > scores[1] > scores[2]:
                    # Escalate alert level to minimum Warning
                    if db_analysis.alert_level == "Normal":
                        db_analysis.alert_level = "Warning"
                    db_analysis.summary_notes = (db_analysis.summary_notes or "") + \
                        f" [TREND ALERT] Depression score has risen for 3 consecutive sessions ({scores[2]:.0f}% → {scores[1]:.0f}% → {scores[0]:.0f}%). Please consult your clinician."
                    db.commit()
        except Exception as trend_err:
            print(f"Trend detection error (non-critical): {trend_err}")


        # --- Save Physical Report (JSON) ---
        report_data = {
            "entry_id": db_entry.id,
            "timestamp": str(db_entry.timestamp),
            "user_id": current_user.id,
            "analysis_result": {
                "depression_score": final_scores["depression_score"],
                "anxiety_score": final_scores["anxiety_score"],
                "stress_score": final_scores["stress_score"],
                "text_emotions": final_scores["text_emotions"],
                "audio_emotions": final_scores["audio_emotions"],
                "video_emotions": final_scores["video_emotions"],
                "alert_level": alert_level,
                "summary": f"Automated Analysis completed. Risk Level: {alert_level}"
            }
        }
        report_path = f"data/reports/report_{db_entry.id}.json"
        with open(report_path, "w") as f:
            json.dump(report_data, f, indent=4)
        
        # HIPAA Audit Log
        from .. import audit
        audit.log_action(db, current_user.id, "SUBMIT_ENTRY", "Journal", resource_id=db_entry.id, details="New journal entry created and analyzed")

        return db_entry

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"CRITICAL ERROR IN JOURNAL ENTRY: {e}")
        raise HTTPException(status_code=500, detail=str(e))
    
    return db_entry

@router.get("/entries", response_model=list[schemas.JournalEntryResponse])
def get_my_entries(current_user: models.User = Depends(deps.get_current_user), db: Session = Depends(database.get_db)):
    # HIPAA Audit Log
    from .. import audit
    audit.log_action(db, current_user.id, "VIEW_RECORDS", "Journal", details="User viewed their own journal entries")
    
    return crud.get_journal_entries(db=db, user_id=current_user.id)
