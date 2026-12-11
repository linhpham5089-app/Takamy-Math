@echo off
chcp 65001 > nul
echo =========================================
echo    Tykamy Math - Khoi dong may chu
echo =========================================
echo.

:: Kiem tra Node.js
node --version > nul 2>&1
if %errorlevel% neq 0 (
    echo [LOI] Khong tim thay Node.js!
    echo Hay tai Node.js tai: https://nodejs.org
    pause
    exit /b 1
)

echo [OK] Node.js san sang
echo [>>] Dang khoi dong may chu tai http://localhost:7777
echo [>>] Nhan Ctrl+C de tat may chu
echo.

:: Mo Chrome hoac Coc Coc sau 2 giay
start "" cmd /c "timeout /t 2 > nul && (start chrome http://localhost:7777 2> nul || start msedge http://localhost:7777 2> nul || start http://localhost:7777)"

:: Chay may chu
node server.js

pause
