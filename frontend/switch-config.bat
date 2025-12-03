@echo off
echo ==========================================
echo   TailwindCSS Configuration Switcher
echo ==========================================
echo.
echo 1. Current (TailwindCSS v4) - Default
echo 2. Legacy (TailwindCSS v3) - Fallback  
echo.
set /p choice="Choose configuration (1 or 2): "

if "%choice%"=="2" goto legacy
if "%choice%"=="1" goto current
goto current

:legacy
echo.
echo Switching to Legacy configuration...
copy postcss.config.legacy.js postcss.config.js
copy tailwind.config.legacy.js tailwind.config.js
copy src\index.legacy.css src\index.css
echo ✅ Switched to Legacy configuration (TailwindCSS v3)
goto end

:current
echo.
echo Using Current configuration...  
echo ✅ Current configuration active (TailwindCSS v4)
goto end

:end
echo.
echo Configuration ready. Restart dev server if running.
echo.
pause