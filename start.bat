@echo off
title Student Management System
echo ============================================
echo   Starting Student Management System
echo ============================================
echo.

cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo [1/4] Creating Python virtual environment...
    python -m venv .venv
)

echo [2/4] Ensuring Python packages are installed...
".venv\Scripts\pip.exe" install -r requirements.txt -q

echo [3/4] Checking React production build...
if not exist "frontend\dist\index.html" (
    echo Building React frontend...
    pushd frontend
    call npm install
    call npm run build
    popd
)

echo [4/4] Running migrations and collecting static files...
".venv\Scripts\python.exe" manage.py migrate --noinput
".venv\Scripts\python.exe" manage.py collectstatic --noinput >nul

echo.
echo App is running at:  http://127.0.0.1:8000
echo Django Admin at:    http://127.0.0.1:8000/admin
echo Press Ctrl+C to stop the server.
echo.

start "" http://127.0.0.1:8000
".venv\Scripts\python.exe" manage.py runserver 127.0.0.1:8000
