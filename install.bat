@echo off
echo ==========================================
echo   SportsBet Pro - Installation Script
echo ==========================================
echo.

echo [1/6] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Backend installation failed!
    pause
    exit /b 1
)
cd..

echo.
echo [2/6] Installing frontend dependencies...
cd frontend  
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Frontend installation failed!
    pause
    exit /b 1
)
cd..

echo.
echo [3/6] Setting up database schema...
echo Please make sure MySQL is running and you have created the database.
echo Run the following commands manually:
echo   mysql -u root -p ^< database\schema.sql
echo   mysql -u root -p ^< database\sample_data.sql
echo.

echo [4/6] Configuring environment...
if not exist backend\.env (
    echo Creating backend .env file...
    copy backend\.env backend\.env.backup 2>nul
    echo Please edit backend\.env with your database configuration
)

echo.
echo [5/6] Building frontend...
cd frontend
call npm run build
if %errorlevel% neq 0 (
    echo WARNING: Frontend build failed, but you can still run in development mode
)
cd..

echo.
echo [6/6] Installation completed!
echo.
echo ==========================================
echo   Next Steps:
echo ==========================================
echo 1. Configure your database connection in backend\.env
echo 2. Start the backend: cd backend ^&^& npm run dev  
echo 3. Start the frontend: cd frontend ^&^& npm run dev
echo 4. Visit http://localhost:3000
echo.
echo Demo credentials:
echo   Email: admin@demo.com
echo   Password: password123
echo.
echo ==========================================
pause