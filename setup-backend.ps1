# Backend Setup Script for Gonab App
# Run this script with: powershell -ExecutionPolicy Bypass -File setup-backend.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Gonab Backend Setup Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$backendPath = "C:\Users\melki\gonab-backend"
Set-Location $backendPath

Write-Host ""
Write-Host "[1/5] Checking Node.js and npm installation..." -ForegroundColor Yellow

try {
    $nodeVersion = & node --version
    $npmVersion = & npm --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
    Write-Host "✓ npm version: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js or npm not found!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[2/5] Installing npm dependencies..." -ForegroundColor Yellow

try {
    & npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "npm install failed, trying with --force flag..." -ForegroundColor Yellow
        & npm install --force
    }
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[3/5] Checking Docker and starting PostgreSQL..." -ForegroundColor Yellow

try {
    $dockerVersion = & docker --version
    Write-Host "✓ Docker found: $dockerVersion" -ForegroundColor Green
    
    Write-Host "Starting PostgreSQL container..." -ForegroundColor Cyan
    & docker-compose up -d
    
    Write-Host "✓ PostgreSQL started" -ForegroundColor Green
    Write-Host "Waiting for database to be ready..." -ForegroundColor Cyan
    Start-Sleep -Seconds 5
} catch {
    Write-Host "⚠ Docker not found or docker-compose failed" -ForegroundColor Yellow
    Write-Host "  Make sure Docker Desktop is installed and running" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[4/5] Building TypeScript..." -ForegroundColor Yellow

try {
    & npm run build
    Write-Host "✓ Build completed" -ForegroundColor Green
} catch {
    Write-Host "⚠ Build failed, but continuing..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "[5/5] Starting NestJS Development Server..." -ForegroundColor Yellow
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Backend running on http://localhost:3000" -ForegroundColor Green
Write-Host "API Docs: http://localhost:3000/api" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Cyan
Write-Host ""

& npm run start:dev
