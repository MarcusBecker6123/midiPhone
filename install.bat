@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js fehlt. Bitte die LTS-Version von https://nodejs.org installieren und dieses Skript erneut starten.
  pause
  exit /b 1
)
where adb >nul 2>&1
if errorlevel 1 (
  echo Hinweis: adb fehlt. Installieren mit: winget install Google.PlatformTools
  echo Danach ein neues Fenster oeffnen.
)
call npm install --omit=dev
echo.
echo Fertig. Starte mit start.bat
pause
