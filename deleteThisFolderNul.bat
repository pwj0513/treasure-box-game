@echo off
chcp 65001 >nul 2>&1
setlocal

echo ================================================
echo  Delete reserved-name file: nul
echo ================================================
echo.

:: Get current folder path
set "TARGET_DIR=%~dp0"
:: Remove trailing backslash
if "%TARGET_DIR:~-1%"=="\" set "TARGET_DIR=%TARGET_DIR:~0,-1%"

echo Target folder: %TARGET_DIR%
echo.

:: Detect nul file using "dir /b" + findstr to bypass reserved name restriction
dir /b /a-d "%TARGET_DIR%" 2>nul | findstr /x /i "nul" >nul 2>&1
if errorlevel 1 (
    echo [INFO] No nul file found in this folder. Nothing to delete.
    goto :end
)

echo [FOUND] nul file detected. Attempting to delete...
echo.

:: Method 1: Use \\.\  UNC prefix to bypass reserved name restriction
del "\\.\%TARGET_DIR%\nul"
if not errorlevel 1 (
    echo [SUCCESS] nul file deleted successfully via UNC prefix.
    goto :verify
)

echo [WARN] Method 1 failed. Trying robocopy method...

:: Method 2: robocopy with empty temp folder
set "TEMP_EMPTY=%TEMP%\empty_nul_purge_%RANDOM%"
mkdir "%TEMP_EMPTY%"
robocopy "%TEMP_EMPTY%" "%TARGET_DIR%" nul /purge
rmdir "%TEMP_EMPTY%"
echo [INFO] Robocopy method executed.

:verify
echo.
echo Verifying...
dir /b /a-d "%TARGET_DIR%" 2>nul | findstr /x /i "nul" >nul 2>&1
if errorlevel 1 (
    echo [OK] Confirmed: nul file no longer exists.
) else (
    echo [FAIL] nul file still exists.
    echo Please try right-click ^> Run as Administrator.
)

:end
echo.
echo ================================================
pause
endlocal
