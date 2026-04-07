# MHD-A Project Notes (Updated: April 2026)

## 1. Project Overview
**MHD-A (Multimodal Analysis for Mental Health Disorders)** is a full-stack AI-powered clinical platform for early detection and continuous monitoring of mental health disorders. It analyzes patient data through three modalities:
- **Text** — Journal entries analyzed by DistilBERT emotion classifier
- **Audio** — Voice recordings analyzed by Wav2Vec2 speech emotion model
- **Video** — Facial images/frames analyzed by Vision Transformer (ViT)

The system fuses these inputs using a weighted **Late Fusion Engine** to calculate risk scores for: **Depression, Anxiety, Stress, Trauma, and Bipolar Disorder**.

---

## 2. Technical Architecture

### Backend (`/backend`)
- **Framework**: FastAPI (Python 3.10+)
- **Server**: Uvicorn (ASGI)
- **Database**: SQLite (`mhd.db`) with SQLAlchemy ORM
- **Authentication**: JWT (OAuth2 Password Bearer, HS256), bcrypt password hashing
- **Containerization**: Docker support via `docker-compose.yml`
- **HIPAA Features**: AES-256 encryption for PHI, immutable audit logging, RBAC

### Frontend (`/frontend`)
- **Framework**: Next.js 14 (React 18)
- **Styling**: Tailwind CSS (dark/light mode via `next-themes`)
- **Visualization**: Chart.js, Radar/Line charts
- **PDF Export**: jsPDF (browser-side, no server needed)
- **Key Libraries**: `axios`, `lucide-react`, `react-webcam`, `framer-motion`

### Machine Learning Engine (`/ml_models`)
Using **Transfer Learning** with pre-trained HuggingFace models (NOT trained from scratch):

| Model | HuggingFace ID | Accuracy | Dataset |
|-------|---------------|----------|---------|
| Text | `bhadresh-savani/distilbert-base-uncased-emotion` | 93.1% | dair-ai/emotion (20K tweets) |
| Audio | `ehcalabres/wav2vec2-lg-xlsr-en-speech-emotion-recognition` | 65.2% | RAVDESS (7,356 recordings) |
| Video | `dima806/facial_emotions_image_detection` | 66.4% | FER-2013 (35,887 images) |

**Audio Note**: Uses `soundfile`+`librosa` for decoding — `ffmpeg` is NOT required.

### Fusion Engine (`fusion.py`)
- **Weights**: Text=40%, Audio=30%, Video=30%
- **Lifestyle Modifiers** (applied after fusion):
  - Sleep < 6hrs → +10% stress, +5% depression
  - Exercise = "never" → +10% depression
  - Substance use (frequent/daily) → +15% anxiety, +10% depression
- **Output**: Scores normalized 0–100 with strict boundary enforcement

---

## 3. User Roles & Access

| Role | Login Redirect | Access |
|------|---------------|--------|
| `patient` | `/dashboard` | Personal journal, PHQ-9, AI results, PDF export |
| `clinician` | `/clinician` | All patients list, risk scores, trend alerts, patient profiles |
| `researcher` | `/clinician` | Same as clinician |

**Role is stored in `localStorage` and sent in JWT** — Navbar, profile page, and dashboards are all role-aware.

---

## 4. Key Features Added (April 2026 Session)

### New Features:
1. **Model Confidence Indicators** — Source chips on each history card (📝 Text ✓ / 🎤 Audio – / 🎥 Video ✓)
2. **PHQ-9 Questionnaire** — Full-stack: 9-question form → 0-27 score → severity label (None/Mild/Moderate/Severe) → saved to DB
3. **Trend Alerts** — Backend detects 3 consecutive sessions of rising depression → auto-appends `[TREND ALERT]` to AI summary
4. **PDF Report Export** — A4-optimised jsPDF reports: rounded progress bars, lavender AI summary box, pinned footer, auto page-break, UTC timestamp
5. **Clinician Dashboard** (`/clinician`) — Full patient panel with search, filter, expandable cards, risk bars, lifestyle flags
6. **Role-Based Routing** — Login redirects patients→`/dashboard`, clinicians→`/clinician`; guards prevent cross-role access
7. **Role-Aware Profile Page** — Shows "Dr. [Name]" for clinicians, "Back to Patient Panel" button
8. **Role-Aware Navbar** — Clinicians see "Patient Panel" + "Clinician" badge; patients see "Dashboard" + "PHQ-9"
9. **About Page Metrics** — Model performance table with benchmark accuracy, datasets, architectures
10. **Audio Model Fix** — Removed ffmpeg dependency; now uses `soundfile`/`librosa` for audio decoding

### UI Polish (Final Pass):
11. **Skeleton Loader** — Clinician patient list shows 4 animated skeleton cards (matching real card layout) while fetching data instead of spinner
12. **Patient Count Badge** — Navbar "Patient Panel" link shows live patient count pill (e.g. `Patient Panel [5]`) fetched from API on every navigation
13. **PDF A4 Margin Fix** — Proper 18mm L/R margins (174mm printable width), `checkPage()` overflow guard auto-adds pages, footer always pinned at y=286

---

## 5. Database Models

| Table | Key Fields |
|-------|-----------|
| `users` | id, email, hashed_password, role, created_at |
| `patient_profiles` | user_id, name, age, height, weight, sleep_hours, exercise_frequency, substance_use, medications, medical_conditions |
| `journal_entries` | id, user_id, timestamp, text_content, audio_path, video_path |
| `analysis_results` | entry_id, depression_score, anxiety_score, stress_score, trauma_score, bipolar_score, alert_level, summary_notes, text_emotions, audio_emotions, video_emotions |
| `phq9_results` | id, user_id, timestamp, q1–q9, total_score, severity |
| `audit_logs` | id, user_id, action, resource, timestamp, details |

---

## 6. API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/auth/register` | POST | No | Register (returns role) |
| `/auth/token` | POST | No | Login → JWT + role |
| `/journal/entries` | GET | Patient | Get own history |
| `/journal/create` | POST | Patient | Submit multimodal entry |
| `/clinician/patients` | GET | Clinician | All patients summary |
| `/phq9/submit` | POST | Patient | Submit PHQ-9 |
| `/phq9/history` | GET | Patient | PHQ-9 past results |
| `/profile/me` | GET/PUT | Any | Own profile |
| `/ws/analyze` | WS | Any | Live WebSocket analysis |

---

## 7. Setup & Execution

### Prerequisites
- Python 3.10+
- Node.js 18+

### Running (Windows)
```bash
# Option 1: Batch scripts
run_backend.bat
run_frontend.bat

# Option 2: Manual
uvicorn backend.main:app --reload   # http://localhost:8000
cd frontend && npm run dev           # http://localhost:3000
```

### Testing Models
```bash
python test_models.py   # Tests all 4 models individually with dummy data
```

---

## 8. Known Issues / Notes
- `@theme` / `@custom-variant` lint warnings in `globals.css` — expected Tailwind v4 behavior, not errors
- Audio model reports `"failed to initialize device PRN"` in some Windows terminals — cosmetic, not functional
- Models load on first request (~10-15s), subsequent requests are fast (cached in memory)
- SQLite is used for development; switch to PostgreSQL for production

---

## 9. Development Status

| Component | Status |
|-----------|--------|
| Backend API | ✅ Fully functional |
| ML Fusion Engine | ✅ Real inference (all 3 models) |
| Patient Dashboard | ✅ Complete with PDF export + source chips |
| Clinician Dashboard | ✅ Complete with role guard + skeleton loader |
| PHQ-9 Screening | ✅ Full stack (frontend + backend + DB) |
| Trend Alerts | ✅ Auto-detected in backend |
| Patient Count Badge | ✅ Live count on navbar |
| PDF A4 Optimisation | ✅ Proper margins, overflow guard, pinned footer |
| HIPAA Audit Logging | ✅ Active |
| Dark/Light Mode | ✅ System-aware |
| IEEE Paper | ✅ Written (`IEEE_Paper_MHD_A.md`) |
| Documentation | ✅ README + Project Notes + Final Report all updated |
