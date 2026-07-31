@echo off
SETLOCAL EnableDelayedExpansion
title CS's Creative Solutions IT Asset Management Server

echo ========================================================
echo   CS's Creative Solutions - IT Asset Management Setup
echo ========================================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not added to your PATH.
    echo Please install Python 3.10+ and try again.
    pause
    exit /b 1
)

:: Create Virtual Environment if not exists
if not exist .venv (
    echo Creating Python virtual environment venv...
    py -3.13 -m venv .venv
    if !errorlevel! neq 0 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
    echo Virtual environment created successfully.
) else (
    echo Found existing virtual environment venv.
)

:: Activate virtual environment and install requirements
echo.
echo Installing/Verifying dependencies - this might take a minute...
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip >nul 2>&1
pip install -r backend/requirements.txt
if !errorlevel! neq 0 (
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
)
echo Dependencies ready.

:: Check if database already seeded (by checking if assets.db exists)
if not exist assets.db (
    echo.
    echo Initializing database tables and seeding mock data...
    python -m backend.app.seed
    if !errorlevel! neq 0 (
        echo [WARNING] Database seeding failed. The app will try to run anyway.
    )
) else (
    echo.
    echo Database assets.db found. Skipping seed. 
    echo To reset or reseed the database, delete assets.db or run: python -m backend.app.seed
)

:: Start browser in background
echo.
echo Launching Application in default browser...
start http://127.0.0.1:8000

:: Run the FastAPI server
echo.
echo Starting FastAPI Uvicorn Server on http://127.0.0.1:8000...
echo Press Ctrl+C to stop the server.
echo.
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000

pause
