@echo off
setlocal enabledelayedexpansion
title PENBROTHERS HRIS - Continuous Full System Regression (All Modules + CRUD)
cd /d "%~dp0.."

echo ============================================================================
echo   PENBROTHERS HRIS / PAYROLL - CONTINUOUS NON-STOP VISUAL REGRESSION
echo ============================================================================
echo   Mode     : Single Chromium Browser (Logs in ONCE, never stops per module!)
echo   Scope    : Administration -^> HRM -^> Time Management -^> Payroll (ALL sub-modules)
echo   CRUD     : Auto Create (AUTO_TEST_) -^> Search -^> Edit -^> Verify
echo   Slow-Mo  : 250ms per action so you can watch every click live
echo ============================================================================
echo.

if not exist "node_modules" (
    echo [INFO] Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

set SLOW_MO=250

call npx playwright test tests/regression/full-continuous-regression.spec.ts --project=chromium --no-deps --headed --workers=1 --reporter=list
set TEST_EXIT=%ERRORLEVEL%

echo.
echo ============================================================================
echo   CONTINUOUS REGRESSION COMPLETE!
echo   Summary Markdown : %CD%\playwright-report\regression-summary.md
echo   Opening HTML Report...
echo ============================================================================
call npx playwright show-report

pause
exit /b %TEST_EXIT%
