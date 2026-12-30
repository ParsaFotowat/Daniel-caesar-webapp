@echo off
rem Updates the price program so it also sends stock, then runs it once.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0update.ps1"
echo.
pause
