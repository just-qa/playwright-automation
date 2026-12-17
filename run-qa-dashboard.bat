@echo off
title PENBROTHERS HRIS - QA Control Center UI
cd /d "%~dp0"

echo ============================================================================
echo   Starting PENBROTHERS HRIS QA Control Center UI at http://localhost:4173
echo   Keep this window open while using the Dashboard.
echo ============================================================================
echo.

REM Open the QA Dashboard in the default browser after 1.5s
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:4173"

node ui\server.mjs
pause
