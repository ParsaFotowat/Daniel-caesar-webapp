@echo off
rem Sends prices to the site once and shows the result.
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0holoo-price-sync.ps1" -Interactive
echo.
pause
