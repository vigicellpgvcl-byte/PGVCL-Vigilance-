@echo off
cd /d "%~dp0"
call npm run build
start "" http://localhost:4173
call npm run dev
pause
