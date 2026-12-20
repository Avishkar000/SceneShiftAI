@echo off
setlocal
cd /d "%~dp0"

echo ==========================================
echo   SceneShift - Local Website Test
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed or is not on PATH.
  echo Install the current Node.js LTS release from https://nodejs.org/,
  echo then close and reopen this window and run START-LOCAL.bat again.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js LTS with npm included.
  pause
  exit /b 1
)

echo Node.js and npm are available.
echo.
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing project dependencies. This needs an internet connection.
  call npm install
  if errorlevel 1 (
    echo.
    echo Dependency installation failed. Check your internet connection
    echo and try again. The project has not been changed by this test.
    pause
    exit /b 1
  )
)

echo.
echo Starting SceneShift. Keep this window open while testing.
echo The browser should open at http://localhost:5173
 echo.
call npm run dev -- --host 127.0.0.1 --open
set EXITCODE=%ERRORLEVEL%
echo.
echo The local server has stopped.
pause
exit /b %EXITCODE%
