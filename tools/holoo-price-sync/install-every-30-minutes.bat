@echo off
rem Creates a Windows scheduled task that sends prices to the site every 30 minutes.
schtasks /Create /F /SC MINUTE /MO 30 /TN "DanielCaesar Price Sync" /TR "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \"%~dp0holoo-price-sync.ps1\""
echo.
echo Done. To remove it later run:  schtasks /Delete /TN "DanielCaesar Price Sync" /F
pause
