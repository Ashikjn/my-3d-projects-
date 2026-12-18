@echo off
setlocal enabledelayedexpansion
title 3D Flat Vector Video Renderer (Node v26.14.0)

echo ========================================================
echo   3D Flat Vector Animation - Universal Render Tool
echo ========================================================

:: 1. Verify Node.js version
for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo [1/4] Detected Node.js: %NODE_VER%
if errorlevel 1 (
    echo [ERROR] Node.js not found in PATH. Please install Node v26.14.0.
    pause
    exit /b 1
)

:: 2. Install packages if node_modules is missing
if not exist "node_modules\" (
    echo [2/4] Installing Three.js r186, Vite, Playwright, and FFmpeg static...
    call npm install --no-audit --no-fund
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [2/4] Dependencies already installed.
)

:: 3. Ensure Chromium is available for headless WebGL rendering
echo [3/4] Checking headless browser for WebGL rendering...
call npx playwright install chromium

:: 4. Run deterministic frame-by-frame render + MP4 muxing
echo [4/4] Rendering 1080x1920 3D vector animation to output\final_short.mp4...
if not exist "output\" mkdir output
node render.mjs --width=1080 --height=1920 --fps=30 --out="output/final_short.mp4"

if errorlevel 1 (
    echo [ERROR] Render failed. Check console logs above.
    pause
    exit /b 1
)

echo ========================================================
echo   SUCCESS! Video saved to: output\final_short.mp4
echo ========================================================
start "" "output"
pause
