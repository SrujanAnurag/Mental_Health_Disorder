# MHD-A: Multimodal Analysis for Mental Health Disorders
**Master of Computer Applications - Final Project Presentation**
**Submitted By:** Kavuri Srujan Anurag (2401600034)
**Guided By:** Mrs. Swathi Voddi, Assistant Professor

---

## Slide 1: Title Slide
* **Title:** Deep Learning Based Multimodal Analysis for Early Detection of Mental Health Disorders
* **Student Name:** Kavuri Srujan Anurag
* **Guide:** Mrs. Swathi Voddi
* **Department:** Computer Science and Applications, K L E F University
* *(Visual: University Logo + Clean Medical/Tech background)*

---

## Slide 2: Abstract
* **The Challenge:** Traditional psychiatric checks are subjective and suffer from geographic scale limitations.
* **The Solution:** "MHD-A", an automated, objective predictive diagnostic tool.
* **Core Approach:** Utilizing Deep Learning to analyze diverse modalities (Text transcripts, Audio acoustics, Video semantics).
* **Delivery:** Secure web application built with FastAPI and Next.js, strictly adhering to HIPAA data compliance.
* **Speaker Note:** *“Good morning everyone. My project, MHD-A, attempts to bridge the gap in mental health diagnostics by bringing objective machine learning analysis directly into the hands of clinicians via a secure web portal.”*

---

## Slide 3: Motivation & Problem Statement
* **Current Limitations:**
  * Diagnosis relies entirely on subjective self-reporting (e.g., PHQ-9).
  * High latency in detecting early symptoms.
  * Massive global shortage of trained psychiatric professionals.
* **Problem Statement:** 
  * How can we objectively quantify mental health deterioration using physiological and linguistic data?
* **Speaker Note:** *“Patients often hide their true feelings or underreport their symptoms on paper forms. My motivation was to build a system that reads the unconscious signals they give off—how they speak, what words they choose, and their facial expressions during clinical sessions.”*

---

## Slide 4: Literature Survey Overview
* **Textual Analysis (NLP):** Existing models use Lexicon counts; modern approaches need Transformer structures (BERT).
* **Acoustic Processing:** Prosodic features (pitch, jitter, MFCCs) reveal physiological stress but lack semantic context.
* **Video & Facial Analysis:** Older computer vision techniques struggle with micro-expressions; 3D-CNNs and ViTs are required for clinical accuracy.
* **The "Fusion" Gap:** Most research relies on a single modality. 
* **Our Contribution:** MHD-A focuses on **Multimodal Fusion**, merging the three distinct neural networks together for a higher confidence interval.

---

## Slide 5: The Proposed System
* **Strictly Objective Metrics:** Reduces human bias out of the diagnosis loop.
* **Multimodal Triage:** Evaluates Text semantics, Audio frequencies, and Video frames simultaneously.
* **Real-time Processing API:** Offloads heavy mathematical GPU computations to a FastAPI backend.
* **Secure Clinician Dashboard:** User-friendly React environment mapping out clear visual analytics for doctors.

---

## Slide 6: System Architecture Overview
* *(Visual: Insert your "System Architecture Diagram" PNG here)*
* **Client Layer:** Next.js / React (Handling state & visuals)
* **Gateway Layer:** FastAPI (Routing, Validation via Pydantic, JWT Auth)
* **ML Layer:** PyTorch Engine (Running inference on isolated tensors)
* **Data Layer:** PostgreSQL (Storing AES-256 encrypted health data)
* **Speaker Note:** *"As seen in the architecture flow, when a session is uploaded, it is routed through a secure load balancer to our FastAPI cluster, which validates the payload before passing it into our internal machine learning bridge."*

---

## Slide 7: Deep Learning Methodology
* **1. Text Modality:** HuggingFace Transformers (`DistilBERT`)
  * *Analyzes semantic pessimism and cognitive distortion.*
* **2. Audio Modality:** `Librosa` Feature Extraction + CNNs
  * *Analyzes MFCCs, pitch variations, and speech rhythm anomalies.*
* **3. Video Modality:** Vision Transformers (ViT) / 3D-CNNs
  * *Analyzes facial micro-expressions frame-by-frame.*
* **The Final Step:** **Late Fusion Algorithm**, merging the three scalar probabilities into singular Depression, Anxiety, and Stress scores.

---

## Slide 8: Technology Stack
* **Frontend:** Next.js (app router), React 18, TailwindCSS, Axios
* **Backend:** Python 3.10, FastAPI, SQLAlchemy
* **Database:** PostgreSQL (with SQLite fallback for local testing)
* **ML Frameworks:** PyTorch, Transformers, Librosa
* **Security:** JWT (JSON Web Tokens), AES-Encrypted volumes, HIPAA-compliant Audit Logs.

---

## Slide 9: Core UML Models
* *(Visual: Insert your "Use Case Diagram" & "Sequence Diagram" alongside each other)*
* **Entities Managed:** Admins, Clinicians, Patients.
* **Execution Flow:** 
  1. Clinician Authentication.
  2. Encrypted Media Ingestion.
  3. Background Vector Feature Extraction.
  4. Immutable Log Generation.
* **Speaker Note:** *"Here we map the system's dynamic control flow. Security is paramount, so an audit log is triggered the exact millisecond the backend receives the clinical payload."*

---

## Slide 10: System Database Design (ER Diagram)
* *(Visual: Insert your "Entity-Relationship (ER) Diagram" PNG here)*
* **Core Tables:**
  * `USER` (Manages global authentication credentials).
  * `PATIENT_PROFILE` (Stores encrypted demographics and medical histories).
  * `JOURNAL_ENTRY` (Stores multimodal file paths for analysis).
  * `ANALYSIS_RESULT` (Stores computed NN probability scores).
* **Speaker Note:** *"Our database is heavily normalized to 3NF. Rather than bloat a single table, the ML output floats are completely segregated from the patient demographic data via foreign keys to ensure data integrity."*

---

## Slide 11: Code Implementation Overview
* *(Visual: Insert a screenshot of your `main.py` or the specific Next.js page you want to explain)*
* **Backend Framework Strategy:** Used `FastAPI` due to its native asynchronous support, allowing heavy ML tensors to compute in background threads without blocking new API requests.
* **Data Ingestion Method:** Leverages `FormData` and `multipart/form-data` to securely stream heavy `.wav` files memory-efficiently.
* **Speaker Note:** *"During implementation, a key engineering decision was to use Python's built-in async/await natively with FastAPI. This prevents our web server from freezing or deadlocking while PyTorch processes deep Neural Networks in the background."*

---

## Slide 12: Security & Compliance (HIPAA)
* **Encryption at Rest:** Patient demographic strings are encrypted before database insertion.
* **Role-Based Access Control (RBAC):** Patients cannot see clinician dashboards; Clinicians only access mapped patients.
* **Audit Logging:** Every single action (login, upload, report generation) leaves a permanent database footprint tracking the `Actor ID` and `Timestamp`.

---

## Slide 13: Implementation & Results (Output Screens)
* *(Visual Grid: Arrange your 4 screenshots beautifully on this slide)*
  * Top-Left: Secure Login Portal
  * Top-Right: The Clinician Dashboard Pie Charts
  * Bottom-Left: Session Media Upload Interface
  * Bottom-Right: The ML Radar/Bar Chart Output
* **Speaker Note:** *"This is the final implemented product interface. The React library successfully renders the complex JSON payload returned by our ML engine into highly readable data graphics."*

---

## Slide 14: Testing and Validation
* **Unit Testing:** `pytest` executed against backend endpoints ensuring 422 rejections for malformed inputs.
* **Integration Testing:** API gateway stress-tested using chunked audio buffers for heavy file uploads.
* **Model Validation:** The final fusion network achieves a statistically significant performance boost over unimodal baselines because text handles sarcasm while audio captures physical fatigue.

---

## Slide 15: Conclusion
* Developed a scalable, end-to-end medical web application architecture.
* Successfully integrated high-latency Deep Learning tensors into a responsive web API using FastAPI.
* Demonstrated that **Multimodal Fusion** is vastly superior to single-metric evaluations for psychiatric triaging.
* Delivered a polished, professional UI ready for potential clinical trials.

---

## Slide 16: Future Enhancements
* **Active Learning (RLHF):** Allowing doctors to "correct" the AI, creating a feedback loop to refine the neural network over time.
* **Wearable Integration:** Utilizing APIs from smartwatches (Heart Rate Variability, Sleep telemetry) as a 4th data modality.
* **Edge Computing:** Running lighter versions of the models locally on hospital networks to prevent sensitive audio from migrating to public cloud networks.

---

## Slide 17: Q & A
* **Thank You!**
* *Open the floor for questions from the Examiners.*
* *Keep a terminal window minimized showing your Next.js and FastAPI servers running in green in case they ask for a live demo!*
