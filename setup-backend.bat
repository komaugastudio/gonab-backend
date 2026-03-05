@echo off
REM Backend Setup Script for Gonab App
REM This script sets up the backend environment and starts the server

cd /d "C:\Users\melki\gonab-backend"

echo ========================================
echo Gonab Backend Setup
echo ========================================

echo.
echo [1/4] Installing npm dependencies...
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [2/4] Starting PostgreSQL database...
call docker-compose up -d
if errorlevel 1 (
    echo Failed to start PostgreSQL. Make sure Docker is installed and running.
    pause
    exit /b 1
)

echo.
echo [3/4] Waiting for database to be ready...
timeout /t 5

echo.
echo [4/4] Starting NestJS development server...
echo.
echo Backend will run on http://localhost:3000
echo.
call npm run start:dev

pause
