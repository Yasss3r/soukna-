@echo off
echo ===================================================================
echo SOUKNA - Starting Next.js Frontend
echo ===================================================================
echo.

cd /d "%~dp0frontend"

echo Storefront & Admin Portal available at http://localhost:3000
echo Admin area at: http://localhost:3000/admin
echo.

npm run dev
pause
