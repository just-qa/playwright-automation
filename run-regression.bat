@echo off
setlocal enabledelayedexpansion
title Multi-Client HRIS + WorkSched Playwright Launcher
cd /d "%~dp0"

if not exist "node_modules" (
    echo [INFO] Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

:configure_client
cls
echo ============================================================================
echo   MULTI-CLIENT HRIS + WORKSCHED PLAYWRIGHT LAUNCHER
echo ============================================================================
echo   Available client env profiles:
set "FOUND_PROFILES=0"
for %%F in (.env.*) do (
    if /I not "%%F"==".env.example" (
        echo     - %%F
        set "FOUND_PROFILES=1"
    )
)
if exist "clients\*.env" (
    for %%F in (clients\*.env) do (
        if /I not "%%~nxF"=="client.env.example" (
            echo     - %%F
            set "FOUND_PROFILES=1"
        )
    )
)
if "!FOUND_PROFILES!"=="0" (
    echo     ^(none yet - using .env; copy .env.example to .env.^<client^> to add profiles^)
)
echo ============================================================================
echo.

rem Reset previous session overrides when selecting/switching a client
set "CLIENT="
set "APP_HOST="
set "ERP_PORT="
set "WS_PORT="
set "DB_HOST="
set "DB_PORT="

set "INPUT_CLIENT="
set /p "INPUT_CLIENT=Enter CLIENT name (or press Enter to use default .env): "
if not "!INPUT_CLIENT!"=="" (
    set "CLIENT=!INPUT_CLIENT!"
    if exist ".env.!CLIENT!" (
        echo [INFO] Loaded client profile: .env.!CLIENT!
    ) else if exist "clients\!CLIENT!.env" (
        echo [INFO] Loaded client profile: clients\!CLIENT!.env
    ) else (
        echo [INFO] No .env.!CLIENT! or clients\!CLIENT!.env found; using .env + runtime overrides.
    )
)

echo.
echo   Current resolved defaults for this client:
node scripts\resolve-spec.cjs --print-env
echo.
echo   Optional runtime overrides (press Enter to keep defaults - never edits .env):
set "INPUT_APP_HOST="
set /p "INPUT_APP_HOST=  APP_HOST (ERP/WorkSched host override) : "
if not "!INPUT_APP_HOST!"=="" set "APP_HOST=!INPUT_APP_HOST!"

set "INPUT_ERP_PORT="
set /p "INPUT_ERP_PORT=  ERP_PORT (HRIS port override)          : "
if not "!INPUT_ERP_PORT!"=="" set "ERP_PORT=!INPUT_ERP_PORT!"

set "INPUT_WS_PORT="
set /p "INPUT_WS_PORT=  WS_PORT  (WorkSched port override)     : "
if not "!INPUT_WS_PORT!"=="" set "WS_PORT=!INPUT_WS_PORT!"

set "INPUT_DB_HOST="
set /p "INPUT_DB_HOST=  DB_HOST  (MySQL host override)         : "
if not "!INPUT_DB_HOST!"=="" set "DB_HOST=!INPUT_DB_HOST!"

set "INPUT_DB_PORT="
set /p "INPUT_DB_PORT=  DB_PORT  (MySQL port override)         : "
if not "!INPUT_DB_PORT!"=="" set "DB_PORT=!INPUT_DB_PORT!"

:menu
echo.
echo ============================================================================
echo   ACTIVE TARGET (runtime only - .env and playwright.config.ts untouched)
echo ============================================================================
node scripts\resolve-spec.cjs --print-env
echo ============================================================================
echo.
echo   [1] Generate / refresh module specs (scripts/generate-module-specs.cjs)
echo   [2] Run all HRIS SmokeTesting       (Headless)
echo   [3] Run all HRIS SmokeTesting       (Headed)
echo   [4] Run all WorkSched tests         (Headless)
echo   [5] Run all WorkSched tests         (Headed)
echo   [6] Run a specific .spec.ts file    (Headed)
echo   [7] Switch Client / Change Ports
echo   [8] Open Playwright HTML Report
echo   [0] Exit
echo.
set "CHOICE="
set /p "CHOICE=Select an option [0-8]: "

if "!CHOICE!"=="1" goto opt_generate
if "!CHOICE!"=="2" goto opt_hris_headless
if "!CHOICE!"=="3" goto opt_hris_headed
if "!CHOICE!"=="4" goto opt_ws_headless
if "!CHOICE!"=="5" goto opt_ws_headed
if "!CHOICE!"=="6" goto opt_single_spec
if "!CHOICE!"=="7" goto configure_client
if "!CHOICE!"=="8" goto opt_report
if "!CHOICE!"=="0" goto opt_exit

echo [WARN] Invalid selection "!CHOICE!". Please choose 0-8.
goto menu

:opt_generate
echo.
set "REFRESH_CHOICE="
set /p "REFRESH_CHOICE=Export latest modules from DB before generating? [Y/n]: "
if /I "!REFRESH_CHOICE!"=="n" (
    call node scripts\generate-module-specs.cjs
) else (
    call node scripts\generate-module-specs.cjs --refresh
)
pause
goto menu

:opt_hris_headless
echo.
echo [RUN] HRIS SmokeTesting (Headless, sequential workers=1)...
call npx playwright test --project=hris
pause
goto menu

:opt_hris_headed
echo.
echo [RUN] HRIS SmokeTesting (Headed, sequential workers=1)...
set "PW_HEADED=1"
call npx playwright test --project=hris --headed
set "PW_HEADED="
pause
goto menu

:opt_ws_headless
echo.
echo [RUN] WorkSched Suite (Headless, sequential workers=1)...
call npx playwright test --project=worksched
pause
goto menu

:opt_ws_headed
echo.
echo [RUN] WorkSched Suite (Headed, sequential workers=1)...
set "PW_HEADED=1"
call npx playwright test --project=worksched --headed
set "PW_HEADED="
pause
goto menu

:opt_single_spec
echo.
echo   Enter full path or partial spec name
echo   Examples: Adm-Branches   ^|   WS-TimeSheet   ^|   tests/SmokeTesting/Payroll/PAY-Allowances.spec.ts
set "SPEC_QUERY="
set /p "SPEC_QUERY=  Spec file / query: "
if "!SPEC_QUERY!"=="" goto menu

set "RESOLVED_SPEC="
set "RESOLVED_PROJECT="
for /f "usebackq tokens=1,2 delims=|" %%A in (`node scripts\resolve-spec.cjs "!SPEC_QUERY!"`) do (
    set "RESOLVED_SPEC=%%A"
    set "RESOLVED_PROJECT=%%B"
)

if "!RESOLVED_SPEC!"=="" (
    echo [WARN] No matching .spec.ts file found for "!SPEC_QUERY!".
    pause
    goto menu
)

echo [RUN] !RESOLVED_SPEC! ^(project: !RESOLVED_PROJECT!, headed^)...
set "PW_HEADED=1"
call npx playwright test "!RESOLVED_SPEC!" --project=!RESOLVED_PROJECT! --headed
set "PW_HEADED="
pause
goto menu

:opt_report
echo.
call npx playwright show-report --port 0
goto menu

:opt_exit
echo.
echo Goodbye!
endlocal
exit /b 0
