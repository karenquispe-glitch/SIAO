@echo off
title SIAO - Inicio del sistema
cd /d "%~dp0"

echo ==========================================
echo        INICIANDO SIAO
echo ==========================================
echo.

if not exist "backend\artisan" (
    echo [ERROR] No se encontro backend\artisan
    pause
    exit /b 1
)

if not exist "frontend\package.json" (
    echo [ERROR] No se encontro frontend\package.json
    pause
    exit /b 1
)

if not exist "backend\.env" (
    echo [ERROR] Falta backend\.env
    pause
    exit /b 1
)

if not exist "frontend\.env" (
    echo [ERROR] Falta frontend\.env
    pause
    exit /b 1
)

echo [1/2] Iniciando Laravel...
start "SIAO Backend - Laravel" cmd /k "cd /d ""%~dp0backend"" && php artisan serve"

timeout /t 2 /nobreak >nul

echo [2/2] Iniciando React/Vite...
start "SIAO Frontend - React" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"

timeout /t 4 /nobreak >nul

echo.
echo SIAO iniciado.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.

start "" "http://localhost:5173"
exit
