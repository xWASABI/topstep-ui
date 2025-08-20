@echo off
echo Cleaning up environment for fresh install...

REM Check if we're in the right directory
if not exist api\NUL (
    echo Error: This script must be run from the root project directory
    exit /b 1
)

if not exist ui\NUL (
    echo Error: This script must be run from the root project directory
    exit /b 1
)

REM Clean API environment
echo Cleaning API environment...
if exist api\venv\ (
    rmdir /s /q api\venv
    echo Removed Python virtual environment
)

REM Clean node_modules
echo Cleaning UI dependencies...
if exist ui\node_modules\ (
    rmdir /s /q ui\node_modules
    echo Removed node_modules
)

echo Cleanup complete. You can now run 'run.bat' to start with a fresh environment.
