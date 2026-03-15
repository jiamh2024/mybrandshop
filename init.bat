@echo off
chcp 65001 >nul
echo ========================================
echo   Brand E-commerce - Setup Script
echo ========================================
echo.

echo [1/4] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)
echo [OK] Node.js is installed

echo.
echo [2/4] Checking MongoDB...
mongosh --version >nul 2>&1
if errorlevel 1 (
    echo [WARN] MongoDB client not found. Please ensure MongoDB service is running.
    echo        You can use Docker: docker run -d -p 27017:27017 --name mongodb mongo:latest
) else (
    echo [OK] MongoDB client is installed
)

echo.
echo [3/4] Installing dependencies...
echo     Installing root dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install root dependencies
    pause
    exit /b 1
)

echo     Installing client dependencies...
cd client
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install client dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo     Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install server dependencies
    cd ..
    pause
    exit /b 1
)
cd ..

echo [OK] Dependencies installed successfully

echo.
echo [4/4] Checking environment configuration...
if not exist server\.env (
    echo     Creating server environment configuration...
    copy server\.env.example server\.env >nul
)
if not exist client\.env.local (
    echo     Creating client environment configuration...
    echo API_URL=http://localhost:5000/api > client\.env.local
)
echo [OK] Environment configuration completed

echo.
echo ========================================
echo   Setup completed successfully!
echo ========================================
echo.
echo To start the application:
echo   1. Development mode: npm run dev
echo   2. Start separately:
echo      - Server: cd server ^&^& npm run dev
echo      - Client: cd client ^&^& npm run dev
echo.
echo Access URLs:
echo   - Frontend: http://localhost:3000
echo   - Backend:  http://localhost:5000
echo.

pause
