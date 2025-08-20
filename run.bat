@echo off
echo Starting Topstep Application...
echo This script will start both the UI and API servers

REM Check for required dependencies
echo Checking dependencies...

REM Check for Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed. Please install it first.
    exit /b 1
)

REM Check for Python
where python >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python is not installed. Please install it first.
    exit /b 1
)

REM Check for compatible Python version (preferably 3.8-3.11)
set PYTHON_CMD=python
for %%v in (3.9 3.10 3.11 3.8) do (
    where python%%v >nul 2>&1
    if !ERRORLEVEL! EQU 0 (
        set PYTHON_CMD=python%%v
        echo Using Python: !PYTHON_CMD!
        goto :found_python
    )
)
:found_python

REM Start UI in a new command prompt
echo Starting UI (React) application...
start "Topstep UI" cmd /c "cd ui && npm install && npm start"

REM Start API in a new command prompt
echo Starting API (FastAPI) application...
start "Topstep API" cmd /c "cd api && if not exist venv %PYTHON_CMD% -m venv venv && venv\Scripts\activate && python -m pip install --upgrade pip && pip install wheel && pip install -r requirements.txt && uvicorn main:app --reload --port 8000"

echo.
echo Both services are now running:
echo   - UI: http://localhost:3000
echo   - API: http://localhost:8000
echo   - API Documentation: http://localhost:8000/docs
echo.
echo Close the command prompt windows to stop the services.
echo.
