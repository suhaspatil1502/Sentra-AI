@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Run npm install in this folder first.
  pause
  exit /b 1
)
if not exist backend\.venv\Scripts\python.exe (
  echo Backend environment not found. See README.md to install backend dependencies.
  pause
  exit /b 1
)
start "SENTRA API" cmd /k "cd /d %~dp0backend && .venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"
start "SENTRA Frontend" cmd /k "cd /d %~dp0 && npm run dev -- --open"
