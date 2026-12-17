@echo off
title PENBROTHERS HRIS - Playwright Interactive UI Mode
cd /d "%~dp0"

echo Launching Playwright Interactive UI Mode (live browser + timeline + DOM snapshots)...
call npx playwright test --ui
pause
