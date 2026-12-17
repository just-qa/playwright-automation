@echo off
rem Usage: use-client.bat dci   |   use-client.bat penbrothers
cd /d "%~dp0"
if "%~1"=="" (echo Usage: use-client.bat ^<client^>  [available: & dir /b clients & echo ]& exit /b 1)
if not exist "clients\%~1.env" (echo clients\%~1.env not found & exit /b 1)
copy /y "clients\%~1.env" ".env" >nul
echo Active client is now %~1
