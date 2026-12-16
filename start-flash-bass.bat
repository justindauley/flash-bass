@echo off
REM Flash Bass: starts a local web server and opens the app in your browser.
REM Close this window to stop the server. Needs Python 3 (already at C:\Python313).
cd /d "%~dp0"
echo Starting Flash Bass at http://localhost:8765/
echo Close this window to stop it.
start "" "http://localhost:8765/"
"C:\Python313\python.exe" -m http.server 8765 --bind 127.0.0.1
