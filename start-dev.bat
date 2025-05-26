@echo off
title VideoTube Dev Setup
color 0A

echo.
echo  ============================================
echo   VideoTube - Starting Development Server
echo  ============================================
echo.

:: ── Check MongoDB ──────────────────────────────────────────────────────────
echo [1/4] Checking MongoDB...
sc query MongoDB >nul 2>&1
if %errorlevel% == 0 (
    net start MongoDB >nul 2>&1
    echo  OK - MongoDB service started
) else (
    echo  NOTE: MongoDB not installed as a service.
    echo  If you use MongoDB Atlas, this is fine.
    echo  Otherwise install MongoDB Community Edition.
)
echo.

:: ── Check .env ─────────────────────────────────────────────────────────────
echo [2/4] Checking backend .env...
if not exist "backend\.env" (
    echo  Creating backend\.env from example...
    copy "backend\.env.example" "backend\.env" >nul
    echo  IMPORTANT: Open backend\.env and fill in your values!
    echo  Specifically: MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET
    pause
) else (
    echo  OK - backend\.env exists
)
echo.

:: ── Install dependencies ───────────────────────────────────────────────────
echo [3/4] Installing dependencies...
echo  Installing backend packages...
cd backend
call npm install --silent
cd ..
echo  Installing frontend packages...
cd frontend
call npm install --silent
cd ..
echo  OK - Dependencies installed
echo.

:: ── Start backend in new window ────────────────────────────────────────────
echo [4/4] Starting servers...
echo  Opening Backend terminal (port 5000)...
start "VideoTube Backend" cmd /k "cd /d %~dp0backend && echo Starting VideoTube Backend... && npm run dev"

:: ── Wait 4 seconds for backend to init ────────────────────────────────────
timeout /t 4 /nobreak >nul

:: ── Start frontend in new window ──────────────────────────────────────────
echo  Opening Frontend terminal (port 3000)...
start "VideoTube Frontend" cmd /k "cd /d %~dp0frontend && echo Starting VideoTube Frontend... && npm start"

echo.
echo  ============================================
echo   Both servers are starting in new windows.
echo.
echo   Backend  -> http://localhost:5000/api/health
echo   Frontend -> http://localhost:3000
echo.
echo   To seed demo data, run in backend window:
echo   node src/utils/seed.js
echo  ============================================
echo.
pause
