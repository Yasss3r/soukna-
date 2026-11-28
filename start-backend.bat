@echo off
echo ===================================================================
echo ATELIER STUDIOS - Starting PHP REST API Server
echo ===================================================================
echo.

WHERE php >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    IF EXIST "C:\xampp\php\php.exe" (
        SET "PHP_CMD=C:\xampp\php\php.exe"
    ) ELSE (
        echo [ERROR] PHP is not found in your system PATH or C:\xampp\php\php.exe.
        pause
        exit /b 1
    )
) ELSE (
    SET "PHP_CMD=php"
)

echo API Server listening at http://localhost:8000
echo Base API URL: http://localhost:8000/api
echo Uploads directory: http://localhost:8000/uploads
echo.
echo Press Ctrl+C to terminate the backend server.
echo.

"%PHP_CMD%" -S localhost:8000 -t "%~dp0backend"
pause
