import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from backend.main import app
from backend.database import Base, get_db
from backend.models import User, JournalEntry, AuditLog
from backend.routers import auth

# Setup Test Database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(scope="module", autouse=True)
def setup_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_register_user():
    response = client.post(
        "/auth/register",
        json={"email": "test@example.com", "password": "password123", "role": "patient"}
    )
    assert response.status_code == 200
    assert response.json()["email"] == "test@example.com"

def test_login_user():
    response = client.post(
        "/auth/token",
        data={"username": "test@example.com", "password": "password123"}
    )
    assert response.status_code == 200
    assert "access_token" in response.json()
    return response.json()["access_token"]

def test_journal_encryption_and_audit():
    # 1. Login
    token = test_login_user()
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Submit Entry
    response = client.post(
        "/journal/entry",
        data={"text_content": "This is a secret message."},
        headers=headers
    )
    assert response.status_code == 200
    entry_id = response.json()["id"]

    # 3. Verify Encryption in DB
    db = TestingSessionLocal()
    db_entry = db.query(JournalEntry).filter(JournalEntry.id == entry_id).first()
    assert db_entry.text_content != "This is a secret message."
    assert "secret" not in db_entry.text_content # Should be encrypted gibberish
    
    # 4. Verify Decryption on Retrieval
    response_get = client.get("/journal/entries", headers=headers)
    assert response_get.status_code == 200
    # The API should return decrypted text
    assert response_get.json()[0]["text_content"] == "This is a secret message."

    # 5. Verify Audit Log
    logs = db.query(AuditLog).filter(AuditLog.user_id == db_entry.user_id).all()
    actions = [log.action for log in logs]
    assert "LOGIN" in actions
    assert "SUBMIT_ENTRY" in actions
    assert "VIEW_RECORDS" in actions
    
    db.close()
