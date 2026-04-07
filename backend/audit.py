from sqlalchemy.orm import Session
from . import models

def log_action(db: Session, user_id: int, action: str, resource_type: str, resource_id: int = None, details: str = None):
    """
    Logs an action to the AuditLog table for HIPAA compliance.
    """
    audit_entry = models.AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details
    )
    db.add(audit_entry)
    db.commit()
    db.refresh(audit_entry)
    return audit_entry
