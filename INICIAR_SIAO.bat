@echo off
start "SIAO Backend" cmd /k "cd /d %~dp0backend && php artisan serve"
start "SIAO Automatizaciones" cmd /k "cd /d %~dp0backend && php artisan schedule:work"
start "SIAO Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
