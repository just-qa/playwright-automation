@echo off
setlocal
title PENBROTHERS HRIS - Playwright Regression Runner Menu
cd /d "%~dp0.."

:MENU
cls
echo ============================================================================
echo   PENBROTHERS HRIS / PAYROLL - PLAYWRIGHT QA AUTOMATION MENU
echo ============================================================================
echo   [1] Run FULL Visual Regression (All Modules - Headed + Slow-Mo)
echo   [2] Run Smoke Test Only (Click and Load All 16 Core Modules)
echo   [3] Run HRM Module CRUD (Departments, Positions, Leave Types, Employees)
echo   [4] Run Time Management CRUD (Holidays, Shift Schedules)
echo   [5] Run Payroll CRUD (Pay Groups, Earnings, Deductions, Allowances, Loan Types)
echo   [6] Run Administration CRUD (Branches, Users, Bank Transfer SFTP Setup)
echo   [7] Run Auth Setup Only (Login and Refresh Session)
echo   [8] Open Playwright Interactive UI Mode (Watch + Time-Travel Trace)
echo   [9] Open Last HTML Test Report
echo   [0] Exit
echo ============================================================================
echo.
set /p CHOICE="Select an option [0-9]: "

set SLOW_MO=300

if "%CHOICE%"=="1" goto RUN_ALL
if "%CHOICE%"=="2" goto RUN_SMOKE
if "%CHOICE%"=="3" goto RUN_HRM
if "%CHOICE%"=="4" goto RUN_TM
if "%CHOICE%"=="5" goto RUN_PAYROLL
if "%CHOICE%"=="6" goto RUN_ADMIN
if "%CHOICE%"=="7" goto RUN_AUTH
if "%CHOICE%"=="8" goto RUN_UI
if "%CHOICE%"=="9" goto OPEN_REPORT
if "%CHOICE%"=="0" exit /b 0

echo Invalid choice. Please try again.
timeout /t 2 >nul
goto MENU

:RUN_ALL
call "%~dp0run-regression.bat"
goto MENU

:RUN_SMOKE
echo.
echo Running 16-Module Visual Smoke Test...
call npx playwright test tests/smoke --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_HRM
echo.
echo Running HRM Module Visual CRUD Tests...
call npx playwright test tests/hrm --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_TM
echo.
echo Running Time Management Visual CRUD Tests...
call npx playwright test tests/time-management --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_PAYROLL
echo.
echo Running Payroll Module Visual CRUD Tests...
call npx playwright test tests/payroll --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_ADMIN
echo.
echo Running Administration Module Visual CRUD Tests...
call npx playwright test tests/administration --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_AUTH
echo.
echo Running Global Authentication Setup...
call npx playwright test --project=setup --headed --workers=1 --reporter=list
pause
goto MENU

:RUN_UI
echo.
echo Launching Playwright Interactive UI Mode...
set SLOW_MO=0
call npx playwright test --ui
goto MENU

:OPEN_REPORT
echo.
call npx playwright show-report
goto MENU
