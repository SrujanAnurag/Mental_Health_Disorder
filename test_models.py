"""
MHD-A Model Test Script
Tests Text, Audio, Video models individually with dummy data.
Run from the root MHD directory: python test_models.py
"""
import os
import sys
import traceback
import wave
import struct
import numpy as np

# ─────────────────────────────────────────────
# ANSI color helpers
GREEN  = "\033[92m"
RED    = "\033[91m"
YELLOW = "\033[93m"
CYAN   = "\033[96m"
RESET  = "\033[0m"
BOLD   = "\033[1m"

def ok(msg):   print(f"  {GREEN}[OK] {msg}{RESET}")
def err(msg):  print(f"  {RED}[ERR] {msg}{RESET}")
def info(msg): print(f"  {CYAN}[..] {msg}{RESET}")
def warn(msg): print(f"  {YELLOW}[WARN] {msg}{RESET}")
def header(msg): print(f"\n{BOLD}{'='*55}\n  {msg}\n{'='*55}{RESET}")

# ─────────────────────────────────────────────
# 1. TEXT MODEL TEST
# ─────────────────────────────────────────────
header("TEST 1: Text Model")
info("Importing TextModel...")
try:
    from ml_models.text_model import TextModel
    ok("Import successful")
except Exception as e:
    err(f"Import failed: {e}")
    traceback.print_exc()

try:
    info("Initializing TextModel...")
    tm = TextModel()
    if tm.mock_mode:
        warn("TextModel running in MOCK MODE (HuggingFace model not loaded)")
    else:
        ok("TextModel loaded in REAL INFERENCE mode")
except Exception as e:
    err(f"Initialization failed: {e}")
    traceback.print_exc()
    sys.exit(1)

try:
    info('Running predict() with: "I feel very sad and hopeless today"')
    result = tm.predict("I feel very sad and hopeless today")
    ok(f"Text result: {result}")
except Exception as e:
    err(f"predict() failed: {e}")
    traceback.print_exc()

try:
    info('Running predict() with empty string ""')
    result = tm.predict("")
    ok(f"Empty text result: depression={result.get('depression', 'N/A'):.3f}")
except Exception as e:
    err(f"predict('') failed: {e}")
    traceback.print_exc()

# ─────────────────────────────────────────────
# 2. AUDIO MODEL TEST
# ─────────────────────────────────────────────
header("TEST 2: Audio Model")
info("Importing AudioModel...")
try:
    from ml_models.audio_model import AudioModel
    ok("Import successful")
except Exception as e:
    err(f"Import failed: {e}")
    traceback.print_exc()

# Create a dummy .wav file (1 second of silence)
DUMMY_AUDIO_PATH = "test_dummy_audio.wav"
try:
    info(f"Creating dummy WAV file at: {DUMMY_AUDIO_PATH}")
    sample_rate = 16000
    duration = 1  # second
    num_samples = sample_rate * duration
    with wave.open(DUMMY_AUDIO_PATH, 'w') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)  # 16-bit
        wf.setframerate(sample_rate)
        silence = struct.pack('<' + 'h' * num_samples, *([0] * num_samples))
        wf.writeframes(silence)
    ok(f"Dummy WAV created ({num_samples} samples, {duration}s)")
except Exception as e:
    err(f"Could not create dummy WAV: {e}")
    DUMMY_AUDIO_PATH = None

try:
    info("Initializing AudioModel...")
    am = AudioModel()
    if am.mock_mode:
        warn("AudioModel running in MOCK MODE (HuggingFace model not loaded)")
    else:
        ok("AudioModel loaded in REAL INFERENCE mode")
except Exception as e:
    err(f"Initialization failed: {e}")
    traceback.print_exc()
    am = None

if am and DUMMY_AUDIO_PATH:
    try:
        info(f"Running predict() with dummy WAV: {DUMMY_AUDIO_PATH}")
        result = am.predict(DUMMY_AUDIO_PATH)
        if "error" in result:
            err(f"predict() returned error: {result['error']}")
        else:
            ok(f"Audio result: depression={result.get('depression', 'N/A'):.3f}, anxiety={result.get('anxiety', 'N/A'):.3f}")
            ok(f"Emotions: {result.get('emotions', {})}")
    except Exception as e:
        err(f"predict() failed: {e}")
        traceback.print_exc()

    try:
        info("Running predict() with non-existent file path...")
        result = am.predict("non_existent_file.wav")
        if "error" in result:
            ok(f"Correctly returned error: {result['error']}")
        else:
            warn(f"No error returned for missing file: {result}")
    except Exception as e:
        err(f"predict(missing_file) raised exception: {e}")

# ─────────────────────────────────────────────
# 3. VIDEO MODEL TEST  
# ─────────────────────────────────────────────
header("TEST 3: Video Model")
info("Importing VideoModel...")
try:
    from ml_models.video_model import VideoModel
    ok("Import successful")
except Exception as e:
    err(f"Import failed: {e}")
    traceback.print_exc()

# Create a dummy image using PIL
DUMMY_IMAGE_PATH = "test_dummy_frame.jpg"
try:
    info(f"Creating dummy image at: {DUMMY_IMAGE_PATH}")
    from PIL import Image as PILImage
    img = PILImage.new("RGB", (224, 224), color=(100, 150, 200))
    img.save(DUMMY_IMAGE_PATH)
    ok(f"Dummy 224x224 RGB image created")
except Exception as e:
    err(f"Could not create dummy image (PIL missing?): {e}")
    DUMMY_IMAGE_PATH = None

try:
    info("Initializing VideoModel...")
    vm = VideoModel()
    if vm.mock_mode:
        warn("VideoModel running in MOCK MODE (HuggingFace model not loaded)")
    else:
        ok("VideoModel loaded in REAL INFERENCE mode")
except Exception as e:
    err(f"Initialization failed: {e}")
    traceback.print_exc()
    vm = None

if vm and DUMMY_IMAGE_PATH:
    try:
        info(f"Running predict() with dummy image: {DUMMY_IMAGE_PATH}")
        result = vm.predict(DUMMY_IMAGE_PATH)
        if "error" in result:
            err(f"predict() returned error: {result['error']}")
        else:
            ok(f"Video result: depression={result.get('depression', 'N/A'):.3f}, anxiety={result.get('anxiety', 'N/A'):.3f}")
            ok(f"Emotions: {result.get('emotions', {})}")
    except Exception as e:
        err(f"predict() failed: {e}")
        traceback.print_exc()

# ─────────────────────────────────────────────
# 4. FUSION ENGINE TEST
# ─────────────────────────────────────────────
header("TEST 4: Fusion Engine")
info("Importing FusionEngine...")
try:
    from ml_models.fusion import FusionEngine
    ok("Import successful")
except Exception as e:
    err(f"Import failed: {e}")
    traceback.print_exc()

try:
    info("Initializing FusionEngine and running fuse() with dummy scores...")
    fe = FusionEngine()
    # Simulate model outputs
    text_res  = {"depression": 0.5, "anxiety": 0.3, "stress": 0.4, "bipolar": 0.1, "trauma": 0.2, "emotions": {"sadness": 0.6, "joy": 0.1}}
    audio_res = {"depression": 0.4, "anxiety": 0.2, "stress": 0.3, "bipolar": 0.0, "trauma": 0.2, "emotions": {"sad": 0.5, "neutral": 0.3}}
    video_res = {"depression": 0.3, "anxiety": 0.1, "stress": 0.2, "bipolar": 0.0, "trauma": 0.1, "emotions": {"sad": 0.4, "neutral": 0.4}}
    profile_data = {"sleep_hours": 5.0, "exercise_frequency": "never", "substance_use": "none"}

    result = fe.fuse(text_res, audio_res, video_res, profile_data=profile_data)
    ok(f"Fusion result: {result}")
    # Validate bounds
    for key in ["depression_score", "anxiety_score", "stress_score", "bipolar_score", "trauma_score"]:
        val = result.get(key, -1)
        if 0 <= val <= 100:
            ok(f"  {key}={val:.2f} [PASS] (within 0-100)")
        else:
            err(f"  {key}={val:.2f} [FAIL] OUT OF BOUNDS!")
except Exception as e:
    err(f"Fusion test failed: {e}")
    traceback.print_exc()

# ─────────────────────────────────────────────
# CLEANUP
# ─────────────────────────────────────────────
header("Cleanup")
for f in [DUMMY_AUDIO_PATH, DUMMY_IMAGE_PATH]:
    if f and os.path.exists(f):
        os.remove(f)
        ok(f"Removed {f}")

print(f"\n{BOLD}{GREEN}All tests complete!{RESET}\n")
