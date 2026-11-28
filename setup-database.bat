@echo off
echo ===================================================================
echo ATELIER STUDIOS - Database Setup & Migration Script
echo ===================================================================
echo.

WHERE php >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    IF EXIST "C:\xampp\php\php.exe" (
        SET "PHP_CMD=C:\xampp\php\php.exe"
    ) ELSE (
        echo [ERROR] PHP is not found in your system PATH or C:\xampp\php\php.exe.
        echo Please ensure PHP 8+ is installed or add it to PATH.
        pause
        exit /b 1
    )
) ELSE (
    SET "PHP_CMD=php"
)

echo Using PHP: %PHP_CMD%
echo.
echo Running backend/migrate.php...
"%PHP_CMD%" "%~dp0backend\migrate.php"

echo.
pause
