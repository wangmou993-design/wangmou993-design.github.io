@echo off
rem Start a local preview server for the homepage and open it in your browser.
rem Keep this window open while previewing. Close it to stop the server.
cd /d "%~dp0"
start "Homepage preview server" cmd /k python -m http.server 8765 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" http://127.0.0.1:8765/
