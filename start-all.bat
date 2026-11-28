@echo off
echo ===================================================================
echo SOUKNA - Launching Full Stack (Backend API + Frontend Storefront)
echo ===================================================================
echo.

start "Soukna PHP Backend (Port 8000)" cmd /k "%~dp0start-backend.bat"
timeout /t 2 /nobreak >nul
start "Soukna Next.js Frontend (Port 3000)" cmd /k "%~dp0start-frontend.bat"

echo Both servers are starting up!
echo - Storefront: http://localhost:3000
echo - Catalog:    http://localhost:3000/products
echo - Admin:      http://localhost:3000/admin
echo - Backend:    http://localhost:8000/api
echo.
pause
