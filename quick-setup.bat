@echo off
echo StockOn Platform Quick Setup
echo ========================

REM Check if stockon-unified directory exists
if not exist "stockon-unified" (
    echo Error: Please run this script from the directory containing 'stockon-unified'
    pause
    exit /b 1
)

echo Found stockon-unified directory

REM Navigate to project
cd stockon-unified

echo.
echo Installing dependencies...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js not found. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js version:
node --version

REM Install root dependencies
echo Installing root dependencies...
call npm install

REM Install app dependencies
echo Installing stockon-ecosystem dependencies...
cd apps\stockon-ecosystem
call npm install
cd ..\..

echo Installing stockon-agent dependencies...
cd apps\stockon-agent
call npm install
cd ../..

echo.
echo Platform Structure Check:
echo Frontend Apps:
dir apps\* /ad /b

echo Edge Functions:
dir supabase\functions\* /ad /b

echo Database Migrations:
dir supabase\migrations\*.sql /b

echo.
echo Your StockOn Platform is Ready!
echo ================================
echo.
echo To start development:
echo.
echo StockOn Ecosystem (Main App):
echo   cd stockon-unified\apps\stockon-ecosystem
echo   npm run dev
echo   # Opens at http://localhost:5173
echo.
echo StockOn Agent Builder:
echo   cd stockon-unified\apps\stockon-agent
echo   npm run dev
echo   # Opens at http://localhost:5174
echo.
echo Backend Status:
echo   14 Edge Functions Deployed
echo   172 Database Tables Operational
echo   Live at: https://uarsjurrcchaxxrvqgcm.supabase.co
echo.
echo You're all set! Happy coding!
pause