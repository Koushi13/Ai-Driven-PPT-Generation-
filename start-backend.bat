@echo off
if "%BACKEND_PORT%"=="" set BACKEND_PORT=8000
if "%BACKEND_HOST%"=="" set BACKEND_HOST=127.0.0.1
echo Starting AI PPT Generator Backend (%BACKEND_HOST%:%BACKEND_PORT%)...
cd /d "%~dp0backend"
python run.py
pause
