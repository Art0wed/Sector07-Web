@echo off
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
  echo Run npm ci in this folder first.
  pause
  exit /b 1
)
node node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5174 --open
if errorlevel 1 pause
