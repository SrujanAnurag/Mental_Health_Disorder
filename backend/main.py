from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routers import auth, journal, clinician, profile, phq9

# Create Database Tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Multimodal Mental Health Analysis API",
    description="Backend API for detecting Depression, Anxiety, and Stress using Text, Audio, and Video.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(journal.router)
app.include_router(clinician.router)
app.include_router(profile.router)
app.include_router(phq9.router)
from .routers import websocket
app.include_router(websocket.router)

@app.get("/")
def read_root():
    return {
        "message": "Welcome to the Multimodal Mental Health Analysis API",
        "status": "System Operational",
        "supported_modalities": ["Text", "Audio", "Video"],
        "detecting": ["Depression", "Anxiety", "Bipolar", "Stress", "Trauma"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
