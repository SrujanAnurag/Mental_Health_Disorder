@echo off
echo Starting Backend Server...
rem Install dependencies
pip install -r backend/requirements.txt

rem Add current directory to PYTHONPATH so python can find 'backend' and 'ml_models'
set PYTHONPATH=%PYTHONPATH%;%CD%

rem Run uvicorn from the root directory, treating 'backend' as a package
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
pause
