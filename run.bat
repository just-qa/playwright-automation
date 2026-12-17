@echo off
setlocal
title HRIS FULL REGRESSION - Administration first, every module
cd /d "%~dp0"

echo ============================================================================
echo   HRIS FULL REGRESSION  (no menu - just runs everything)
echo ============================================================================
echo   Client : from .env (BASE_URL / DB_*)      switch: use-client.bat dci
echo   Order  : Administration, Human Resource Mgmt, Time Mgmt, Payroll, then rest
echo   Steps  : 1 activate ALL modules (backup saved)   2 refresh module/CRUD plan
echo            3 crawl + CRUD (headed)                 4 RESTORE original state
echo ============================================================================
echo.

if not exist "node_modules" (
    echo [INFO] Installing npm dependencies...
    call npm install || (echo [ERROR] npm install failed. & pause & exit /b 1)
)

set SLOW_MO=150
call node utils\run-all.cjs --headed
set TEST_EXIT=%ERRORLEVEL%

call npx playwright show-report --port 0
pause
exit /b %TEST_EXIT%
