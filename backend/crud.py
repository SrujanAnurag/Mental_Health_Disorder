# backend/crud.py
from sqlalchemy.orm import Session
from . import models, schemas, security

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def get_journal_entries(db: Session, user_id: int, skip: int = 0, limit: int = 100):
    from .encryption import decrypt_data
    entries = db.query(models.JournalEntry).filter(models.JournalEntry.user_id == user_id).offset(skip).limit(limit).all()
    
    # Decrypt content on the fly
    for entry in entries:
        entry.text_content = decrypt_data(entry.text_content)
        
    return entries

def create_journal_entry(db: Session, entry: schemas.JournalEntryCreate, user_id: int, audio_path: str = None, video_path: str = None):
    from .encryption import encrypt_data
    
    encrypted_text = encrypt_data(entry.text_content)
    
    db_entry = models.JournalEntry(
        user_id=user_id,
        text_content=encrypted_text,
        audio_path=audio_path,
        video_path=video_path
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry

def create_user(db: Session, user: schemas.UserCreate):
    hashed_password = security.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        role=user.role
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
