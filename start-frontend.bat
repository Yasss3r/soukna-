@echo off
echo ===================================================================
echo SOUKNA - Starting Next.js Frontend
echo ===================================================================
echo.

cd /d "%~dp0frontend"

REM Clean stale webpack/next cache to prevent missing chunk errors
if exist .next\cache rmdir /s /q .next\cache

echo Storefront & Admin Portal available at http://localhost:3000
echo Admin area at: http://localhost:3000/admin
echo.

npm run dev
pause
