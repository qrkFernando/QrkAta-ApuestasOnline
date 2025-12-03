@echo off
echo ==========================================
echo   SportsBet Pro - Development Servers
echo ==========================================
echo.

echo Starting development servers...
echo Backend: http://localhost:5001
echo Frontend: http://localhost:3000
echo.

echo Press Ctrl+C to stop both servers
echo.

start cmd /k "cd /d %~dp0backend && echo Starting Backend Server... && npm run dev"
timeout /t 3 /nobreak > nul
start cmd /k "cd /d %~dp0frontend && echo Starting Frontend Server... && npm run dev"

echo Both servers started in separate windows.
echo.
echo Demo credentials:
echo Email: admin@demo.com
echo Password: password123
echo.
echo Press any key to exit...
pause > nul