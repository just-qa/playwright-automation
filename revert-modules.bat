@echo off
cd /d "%~dp0"
echo Restoring modules to their original active/inactive state (from backup)...
call node utils\db-activate-modules.cjs revert
pause
